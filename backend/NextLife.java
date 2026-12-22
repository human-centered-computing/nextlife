import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

public class NextLife {
    private static final Pattern DOMAIN = Pattern.compile(
        "(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\\.)+[a-zA-Z](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?");
    private record Probe(String id, String url, String bodyMarker) {}
    // Fixed internal Compose hostnames, never caller-supplied targets or Docker socket access.
    private static final List<Probe> MODULES = List.of(
        new Probe("nextdesign", "http://nextdesign:80/health", "ok"),
        new Probe("nextid", "http://preview-nextid:9000/health/ready", "UP"),
        new Probe("nextdeveloper", "http://hcc-nextdeveloper-api:8080/api/nextdeveloper/health", "nextdeveloper"),
        new Probe("nextrole", "http://hcc-nextrole-api:8096/health", "\"status\""),
        new Probe("nextlog", "http://hcc-nextlog-api:8095/actuator/health", "UP"),
        new Probe("nextsupport", "http://hcc-nextsupport-api:8197/api/nextsupport/health", "nextsupport"),
        new Probe("nextorg", "http://hcc-nextorg-api:8101/actuator/health", "UP"),
        new Probe("nextvoice", "http://hcc-nextvoice-api:8099/actuator/health", "UP"),
        new Probe("nextproject", "http://hcc-nextproject-api:8103/actuator/health", "UP"),
        new Probe("nextresult", "http://hcc-nextresult-api:8105/actuator/health", "UP"),
        new Probe("nextnotify", "http://hcc-nextnotify-api:8098/api/nextnotify/health", "nextnotify"),
        new Probe("nextai", "http://hcc-nextai-api:8107/actuator/health", "UP"),
        new Probe("nextcontribution", "http://hcc-nextcontribution-api:8211/api/v1/status", "nextcontribution"));
    private static final String SETUP_PREFIX = "/api/nextlife/setup/plan/";
    private static final Pattern SETUP_PLAN = Pattern.compile(
        "/api/nextlife/setup/plan/(next[a-z0-9._-]{0,95})/(install|update|remove)");
    private static final java.util.Set<String> PERSONAL_CORE = java.util.Set.of("nextlife", "nextid", "nextdesign");

    // Read-only policy preview. Do not accept caller-supplied image strings, paths,
    // shell arguments, or a remote worker URL. Mutation belongs to a paired installer.
    static String setupPlan(String path) {
        var match = SETUP_PLAN.matcher(path);
        if (!match.matches()) return null;
        String module = match.group(1), action = match.group(2);
        boolean core = PERSONAL_CORE.contains(module);
        String reason = !core ? "IMAGE_UNVERIFIED"
            : action.equals("remove") ? "CORE_PROTECTED" : "RUNNER_NOT_CONNECTED";
        return "{\"module\":\"" + module + "\",\"action\":\"" + action
             + "\",\"mode\":\"PREVIEW\",\"reason\":\"" + reason
             + "\",\"preserveData\":true}";
    }

    private static final Pattern SETUP_STATUS = Pattern.compile("/api/nextlife/setup/status/(next[a-z0-9._-]{0,95})");
    private static final Pattern RELEASE_VERSION = Pattern.compile("(0|[1-9][0-9]{0,8})[.](0|[1-9][0-9]{0,8})[.](0|[1-9][0-9]{0,8})");

    static boolean newerRelease(String installed, String candidate) {
        if (installed == null || candidate == null) return false;
        var a = RELEASE_VERSION.matcher(installed);
        var b = RELEASE_VERSION.matcher(candidate);
        if (!a.matches() || !b.matches()) return false;
        for (int i = 1; i <= 3; i++) {
            int diff = Integer.compare(Integer.parseInt(b.group(i)), Integer.parseInt(a.group(i)));
            if (diff != 0) return diff > 0;
        }
        return false;
    }

    static String setupStatus(String path) {
        var match = SETUP_STATUS.matcher(path);
        if (!match.matches()) return null;
        String module = match.group(1);
        boolean core = PERSONAL_CORE.contains(module);
        // A positive live probe proves presence. A failed/unavailable probe never proves absence.
        boolean running = module.equals("nextlife") || modulesSnapshot.contains("{\"id\":\"" + module + "\"}");
        String prefix = "NEXTSETUP_" + module.toUpperCase(java.util.Locale.ROOT) + "_";
        String provisioned = core ? System.getenv(prefix + "PRESENCE") : null;
        String presence = running || "INSTALLED".equals(provisioned) ? "INSTALLED"
            : "ABSENT".equals(provisioned) ? "ABSENT" : "UNKNOWN";
        String installedVersion = core && "INSTALLED".equals(presence) ? System.getenv(prefix + "INSTALLED_VERSION") : null;
        String versionJson = installedVersion != null && installedVersion.matches("[a-zA-Z0-9][a-zA-Z0-9._+~-]{0,63}")
            ? "\"" + installedVersion + "\"" : "null";
        boolean update = core && "INSTALLED".equals(presence)
            && newerRelease(installedVersion, System.getenv(prefix + "VERIFIED_RELEASE_VERSION"));
        return "{\"module\":\"" + module + "\",\"presence\":\"" + presence + "\",\"imageVerified\":" + core
            + ",\"updateAvailable\":" + update + ",\"protectedCore\":" + core + ",\"installedVersion\":" + versionJson + "}";
    }

    private static volatile String modulesSnapshot = "{\"modules\":[],\"checkedAt\":null}";
    private static void checkModules() {
        List<String> active = new ArrayList<>();
        for (Probe probe : MODULES) {
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) URI.create(probe.url()).toURL().openConnection(java.net.Proxy.NO_PROXY);
                conn.setConnectTimeout(650);
                conn.setReadTimeout(650);
                conn.setInstanceFollowRedirects(false);
                if (conn.getResponseCode() != 200) continue;
                try (var in = conn.getInputStream()) {
                    var text = new String(in.readNBytes(2048), StandardCharsets.UTF_8);
                    if (text.contains(probe.bodyMarker()))
                        active.add("{\"id\":\"" + probe.id() + "\"}");
                }
            } catch (IOException ignored) {
                // Down or not installed: do not advertise it.
            } finally {
                if (conn != null) conn.disconnect();
            }
        }
        modulesSnapshot = "{\"modules\":[" + String.join(",", active)
            + "],\"checkedAt\":\"" + Instant.now() + "\"}";
    }
    public static void main(String[] args) throws IOException {
        String domain = System.getenv("NEXTLIFE_DOMAIN");
        if (domain == null || domain.length() > 253 || !DOMAIN.matcher(domain).matches()) {
            throw new IllegalArgumentException("NEXTLIFE_DOMAIN must be a valid hostname");
        }
        int port;
        try {
            port = Integer.parseInt(System.getenv().getOrDefault("NEXTLIFE_BACKEND_PORT", "8080"));
            if (port < 1 || port > 65535) throw new NumberFormatException();
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("NEXTLIFE_BACKEND_PORT must be between 1 and 65535");
        }
        if (args.length == 1 && args[0].equals("--health-check")) {
            HttpURLConnection connection = (HttpURLConnection) URI
                .create("http://127.0.0.1:" + port + "/api/nextlife/health")
                .toURL().openConnection(java.net.Proxy.NO_PROXY);
            connection.setConnectTimeout(1500);
            connection.setReadTimeout(1500);
            connection.setInstanceFollowRedirects(false);
            connection.setRequestMethod("HEAD");
            try {
                if (connection.getResponseCode() != 200) System.exit(1);
            } finally {
                connection.disconnect();
            }
            return;
        }
        if (args.length != 0) throw new IllegalArgumentException("Unknown NextLife command");
        HttpServer server = HttpServer.create(new InetSocketAddress("0.0.0.0", port), 32);
        server.setExecutor(Executors.newFixedThreadPool(4));
        server.createContext("/", request -> handle(request, domain));
        server.start();
        Executors.newSingleThreadScheduledExecutor().scheduleWithFixedDelay(NextLife::checkModules, 0, 10, TimeUnit.SECONDS);
    }
    private static void handle(HttpExchange request, String domain) throws IOException {
        try (request) {
            String path = request.getRequestURI().getRawPath();
            String body;
            int status;
            if ((path.startsWith(SETUP_PREFIX) || path.startsWith("/api/nextlife/setup/status/"))
                    && domain.endsWith(".localhost")) {
                String plan = request.getRequestURI().getRawQuery() != null ? null
                    : path.startsWith(SETUP_PREFIX) ? setupPlan(path) : setupStatus(path);
                if (!request.getRequestMethod().equals("GET") && !request.getRequestMethod().equals("HEAD")) {
                    request.getResponseHeaders().set("Allow", "GET, HEAD");
                    status = 405;
                    body = "{\"error\":\"METHOD_NOT_ALLOWED\"}";
                } else if (plan == null) {
                    status = 404;
                    body = "{\"error\":\"UNKNOWN_SETUP_PLAN\"}";
                } else {
                    status = 200;
                    body = plan;
                }
            } else if (!path.equals("/api/nextlife/health") && !path.equals("/api/nextlife/config") && !path.equals("/api/modules")) {
                status = 404;
                body = "{\"error\":\"NOT_FOUND\"}";
            } else if (!request.getRequestMethod().equals("GET") && !request.getRequestMethod().equals("HEAD")) {
                request.getResponseHeaders().set("Allow", "GET, HEAD");
                status = 405;
                body = "{\"error\":\"METHOD_NOT_ALLOWED\"}";
            } else {
                status = 200;
                body = path.equals("/api/modules") ? modulesSnapshot : path.endsWith("/health")
                    ? "{\"service\":\"nextlife\",\"status\":\"ok\",\"scope\":\"bootstrap\"}"
                    : "{\"service\":\"nextlife\",\"domain\":\"" + domain + "\",\"scope\":\"bootstrap\"}";
            }
            byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
            request.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
            request.getResponseHeaders().set("Cache-Control", "no-store");
            request.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
            if (request.getRequestMethod().equals("HEAD")) {
                request.getResponseHeaders().set("Content-Length", Integer.toString(bytes.length));
                request.sendResponseHeaders(status, -1);
            } else {
                request.sendResponseHeaders(status, bytes.length);
                request.getResponseBody().write(bytes);
            }
        }
    }
}
