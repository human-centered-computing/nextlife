#!/usr/bin/env python3
"""Prepare a new loopback-only NextSupport fixture without starting Docker."""

import argparse
from ipaddress import IPv4Address
import json
from pathlib import Path
import re
import secrets
import subprocess

from prepare import base_domain, prepare, private_network, write_json

NEXTSUPPORT = "ghcr.io/human-centered-computing/nextsupport@sha256:11b9c6ca587ee679048b20bd9eb9f120dfcfb1b65140bc04d4c35467778f6f47"
FRONTEND_PREFIX = "ghcr.io/human-centered-computing/nextdesign-frontend@sha256:"
FIXTURE_SCOPE = "11111111-1111-4111-8111-111111111111"
BASE_TEST_PROJECT = "test-nextlife-setup"
FIXTURE_PORT = 19443
GUIDES_PATH = "/api/nextsupport/online/nextsupport/guides"


def frontend_digest(value):
    if not re.fullmatch(re.escape(FRONTEND_PREFIX) + r"[a-f0-9]{64}", value):
        raise argparse.ArgumentTypeError("Provide an approved immutable NextDesign GHCR frontend digest.")
    return value


def require_once(raw, old, new):
    if raw.count(old) != 1:
        raise ValueError("The baseline Default test bundle shape changed; stop for fixture review.")
    return raw.replace(old, new, 1)


def map_setting(name, protocol_mapper, config):
    return {"name": name, "protocol": "openid-connect", "protocolMapper": protocol_mapper,
            "consentRequired": False, "config": {
                **config, "access.token.claim": "true", "id.token.claim": "false",
                "userinfo.token.claim": "false",
            }}


def create_fixture(state, domain, cert, privkey, network, frontend):
    if not domain.endswith(".test"):
        raise ValueError("The synthetic fixture requires a reserved .test domain.")
    if state.exists() or state.is_symlink():
        raise ValueError("The fixture state directory already exists.")
    prepare(state, domain, cert, privkey, IPv4Address("127.0.0.1"), network, BASE_TEST_PROJECT)
    portal = f"https://nextlife.{domain}"
    identity = f"https://nextid.{domain}"

    def scoped_urls(raw):
        return raw.replace(portal, f"{portal}:{FIXTURE_PORT}").replace(
            identity, f"{identity}:{FIXTURE_PORT}")

    runtime = json.loads(scoped_urls((state / "runtime-config.json").read_text()))
    runtime["deploymentMode"] = "local-test-support"
    write_json(state, "runtime-config.json", runtime)
    catalog_path = state / "module-catalog.json"
    write_json(state, catalog_path.name, json.loads(scoped_urls(catalog_path.read_text())))
    realm_path = state / "realm.json"
    realm = json.loads(scoped_urls(realm_path.read_text()))
    realm["roles"]["realm"].append({"name": "nextsupport.view"})
    client = realm["clients"][0]
    client["protocolMappers"] = [
        map_setting("synthetic-support-audience", "oidc-audience-mapper",
                    {"included.custom.audience": "nextsupport-api"}),
        map_setting("synthetic-support-scope", "oidc-hardcoded-claim-mapper",
                    {"claim.name": "institution_id", "claim.value": FIXTURE_SCOPE,
                     "jsonType.label": "String"}),
    ]
    realm["users"][0]["realmRoles"].append("nextsupport.view")
    ungranted_password = secrets.token_hex(24)
    realm["users"].append({
        "username": "nextlife-no-support", "enabled": True, "emailVerified": True,
        "firstName": "Synthetic", "lastName": "Viewer", "email": "ungranted@example.invalid",
        "realmRoles": ["nextid.view"],
        "credentials": [{"type": "password", "value": ungranted_password,
                         "temporary": False}],
    })
    write_json(state, "realm.json", realm)
    with (state / "compose.env").open("a", encoding="utf-8") as out:
        out.write(f"NEXTLIFE_UNGRANTED_VIEWER_PASSWORD={ungranted_password}\n")

    compose_path = state / "compose.yaml"
    compose = compose_path.read_text()
    compose = require_once(compose, ":443:443\"", f":{FIXTURE_PORT}:443\"")
    compose = require_once(compose, '      KC_HOSTNAME: https://nextid.${NEXTLIFE_DOMAIN:?Run prepare.py first}\n',
                           f'      KC_HOSTNAME: https://nextid.${{NEXTLIFE_DOMAIN:?Run prepare.py first}}:{FIXTURE_PORT}\n')
    compose = re.sub(rf"(?m)^    image: {re.escape(FRONTEND_PREFIX)}[a-f0-9]{{64}}$",
                     f"    image: {frontend}", compose, count=1)
    if f"    image: {frontend}\n" not in compose:
        raise ValueError("The baseline frontend pin was not recognized.")
    compose = require_once(compose, "  gateway:\n", f"""  nextsupport:
    image: {NEXTSUPPORT}
    platform: linux/amd64
    depends_on: [nextid]
    environment:
      NEXTSUPPORT_ISSUER_URI: https://nextid.{domain}:{FIXTURE_PORT}/realms/nextlife-local
      NEXTSUPPORT_JWKS_URI: http://nextid:8080/realms/nextlife-local/protocol/openid-connect/certs
      NEXTSUPPORT_INSTITUTION_ID: {FIXTURE_SCOPE}
      NEXTSUPPORT_AUDIENCE: nextsupport-api
      NEXTSUPPORT_NEXTAI_URL: ""
    networks: [identity]
  gateway:
""")
    # Match only the gateway's dependency, not the added NextSupport one.
    gateway = compose.index("  gateway:\n")
    compose = compose[:gateway] + require_once(compose[gateway:],
              "    depends_on: [nextid]\n", "    depends_on: [nextid, nextsupport]\n")
    compose_path.write_text(compose, encoding="utf-8")
    nginx_path = state / "gateway.conf"
    original = scoped_urls(nginx_path.read_text())
    original = require_once(original, "    proxy_set_header X-Forwarded-Port 443;\n",
                            f"    proxy_set_header X-Forwarded-Port {FIXTURE_PORT};\n")
    for header in ("Host", "X-Forwarded-Host"):
        old = f"    proxy_set_header {header} nextid.{domain};\n"
        if old in original:
            original = require_once(original, old,
                       f"    proxy_set_header {header} nextid.{domain}:{FIXTURE_PORT};\n")
    nginx_path.write_text(require_once(original, "  location /api/ { return 404; }\n",
        f"""  location = {GUIDES_PATH} {{
    limit_except GET {{ deny all; }}
    proxy_set_header Authorization $http_authorization;
    proxy_pass http://nextsupport:8197;
  }}
  location /api/ {{ return 404; }}
"""), encoding="utf-8")
    (state / "support-fixture.bundle").touch(mode=0o600, exist_ok=False)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--domain", type=base_domain, default="example.test")
    parser.add_argument("--state", type=Path, required=True)
    parser.add_argument("--cert", type=Path, required=True)
    parser.add_argument("--key", type=Path, required=True)
    parser.add_argument("--frontend-image", type=frontend_digest, required=True)
    parser.add_argument("--network-cidr", type=private_network)
    args = parser.parse_args()
    try:
        create_fixture(args.state, args.domain, args.cert, args.key, args.network_cidr, args.frontend_image)
    except (ValueError, OSError, subprocess.CalledProcessError):
        parser.exit(1, "Fixture preparation failed; use a new state directory and matching synthetic TLS files. No services started.\n")
    print("Prepared synthetic NextSupport test bundle. No services started.")


if __name__ == "__main__":
    main()
