# NextLife Default: custom domain plan

One setting, `--domain`, derives the NextLife portal and NextID addresses together. The default base is `muratdelen.com`.

| Base domain | NextLife | NextID |
| --- | --- | --- |
| `muratdelen.com` (default) | `https://nextlife.muratdelen.com` | `https://nextid.muratdelen.com` |
| `example.test` (example override) | `https://nextlife.example.test` | `https://nextid.example.test` |

From the NextLife repository root, with Python 3:

```sh
# Show the default plan
python3 examples/default/domain/render.py

# Save a plan for another domain. Substitute a domain you control for a real deployment.
python3 examples/default/domain/render.py --domain example.test > nextlife-domain-plan.json

# Check defaults, custom domains and rejection of malformed input.
python3 examples/default/domain/test_render.py
```

The renderer generates JSON only. It makes no network calls, reads no institution profile, accepts no secrets, changes no DNS, and does not start Docker. It accepts a bare DNS domain, not a URL, path, port, or wildcard; use ASCII IDNA notation for international domains. `example.test` is for configuration tests only.

## How to use this plan when the domain deployment is ready

1. At your DNS provider, point **both** hostnames in `hosts` at your chosen reverse proxy. Configure trusted HTTPS certificates for both. The default output is not proof that these records or certificates already exist.
2. Use the `portal` keys as overrides in the portal runtime configuration. The release must support the institution-neutral `local-default` mode. Route each hostname to its own service. The portal CSP must allow the exact NextID origin in `connect-src` and `frame-src` without accepting arbitrary origins.
3. Use `identity.environment` for NextID and apply `identity.realmPatch` to the matching Keycloak realm/client. It is a settings overlay, **not** a complete realm import. Apply the exact HTTPS callback, web origin and post-logout URL together. If the proxy terminates TLS, configure NextID to accept forwarded headers only from that trusted proxy, and have the proxy overwrite incoming forwarded headers. Keep the NextID/database upstream ports private.
4. Check that OIDC discovery reports the exact generated issuer. Test sign-in, protected-page redirect and sign-out over HTTPS before routing real users. Do not enable insecure HTTP or wildcard redirects to bypass failures.

This is a configuration renderer, not a finished Internet installer. It does not replace the localhost pilot or set up a server, DNS, certificates, or real accounts. Public source visibility does not guarantee anonymous registry access for the NextID and NextDesign images; use approved published digests and verify pull access before deployment. This document changes neither package visibility nor institutional configuration.

## Türkçe

Varsayılan `muratdelen.com` alanı için NextLife adresi `https://nextlife.muratdelen.com`, NextID adresi `https://nextid.muratdelen.com` olarak üretilir. `--domain` ile kendi alan adınızı verdiğinizde iki adresle birlikte oturum açma dönüş adresi, oturum kapatma adresi, izinli tarayıcı kaynağı ve NextID kimlik adresi de değişir. Komut yalnızca JSON üretir; DNS kaydı açmaz, sertifika almaz ve Docker başlatmaz.

Gerçek kurulum için iki alt alanın DNS kaydını ve HTTPS sertifikasını hazırlayın. Planı portal ve NextID yapılandırmasına birlikte uygulayın, yayımlanmış imajları indirme yetkinizi ve HTTPS giriş/çıkış akışını doğrulayın. Yerel pilot, bu İnternet kurulumundan ayrıdır.
