package com.projetreparties.auth.config;

import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

public final class EnvLoader {
    private EnvLoader() {
    }

    public static void load() {
        Path path = Paths.get(".env");
        if (!Files.isRegularFile(path)) {
            return;
        }
        try (BufferedReader reader = Files.newBufferedReader(path, StandardCharsets.UTF_8)) {
            String line;
            while ((line = reader.readLine()) != null) {
                String entry = line.trim();
                if (entry.isEmpty() || entry.startsWith("#")) {
                    continue;
                }
                int separator = entry.indexOf('=');
                if (separator <= 0) {
                    continue;
                }
                String name = entry.substring(0, separator).trim();
                String value = entry.substring(separator + 1).trim();
                if (value.length() >= 2 && ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'")))) {
                    value = value.substring(1, value.length() - 1);
                }
                if (System.getenv(name) == null && System.getProperty(name) == null) {
                    System.setProperty(name, value);
                }
            }
        } catch (IOException e) {
            throw new IllegalStateException("Impossible de lire le fichier .env", e);
        }
    }
}
