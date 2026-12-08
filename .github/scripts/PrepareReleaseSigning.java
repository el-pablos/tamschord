import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.util.Base64;
import java.util.Properties;

class PrepareReleaseSigning {
    static String required(String name) {
        String value = System.getenv(name);
        if (value == null || value.isEmpty()) throw new IllegalArgumentException("Missing " + name);
        return value;
    }

    public static void main(String[] args) throws Exception {
        String storePassword = required("KEYSTORE_PASSWORD");
        String keyPassword = required("KEY_PASSWORD");
        String alias = required("KEY_ALIAS");
        byte[] bytes = Base64.getDecoder().decode(required("KEYSTORE_BASE64").replaceAll("\\s", ""));
        KeyStore store = KeyStore.getInstance("JKS"); // JDK 17 also reads PKCS12 stores in compatibility mode.
        store.load(new ByteArrayInputStream(bytes), storePassword.toCharArray());
        if (!(store.getKey(alias, keyPassword.toCharArray()) instanceof PrivateKey))
            throw new IllegalArgumentException("KEY_ALIAS does not reference a private key");

        Path file = Path.of("tamschord-release.jks");
        Files.write(file, bytes);
        Properties props = new Properties();
        props.setProperty("storeFile", file.toString());
        props.setProperty("storePassword", storePassword);
        props.setProperty("keyAlias", alias);
        props.setProperty("keyPassword", keyPassword);
        try (var out = Files.newOutputStream(Path.of("keystore.properties"))) {
            props.store(out, null);
        }
    }
}
