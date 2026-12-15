import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

public class NextLife {
    private static final Pattern DOMAIN = Pattern.compile(
        "(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\\.)+[a-zA-Z](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?");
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
    }
    private static void handle(HttpExchange request, String domain) throws IOException {
        try (request) {
            String path = request.getRequestURI().getRawPath();
            String body;
            int status;
            if (!path.equals("/api/nextlife/health") && !path.equals("/api/nextlife/config")) {
                status = 404;
                body = "{\"error\":\"NOT_FOUND\"}";
            } else if (!request.getRequestMethod().equals("GET") && !request.getRequestMethod().equals("HEAD")) {
                request.getResponseHeaders().set("Allow", "GET, HEAD");
                status = 405;
                body = "{\"error\":\"METHOD_NOT_ALLOWED\"}";
            } else {
                status = 200;
                body = path.endsWith("/health")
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
