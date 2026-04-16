package com.spurgeon.taskflow.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spurgeon.taskflow.domain.User;
import com.spurgeon.taskflow.dto.AuthResponse;
import com.spurgeon.taskflow.dto.UserResponse;
import com.spurgeon.taskflow.repository.UserRepository;
import com.spurgeon.taskflow.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class GoogleAuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final ObjectMapper objectMapper;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    public AuthResponse authenticateWithGoogle(String idToken) {
        log.info("Processing Google authentication request");
        // Verify the token with Google's tokeninfo endpoint
        JsonNode tokenInfo = verifyGoogleToken(idToken);

        String email = tokenInfo.get("email").asText();
        String name = tokenInfo.has("name") ? tokenInfo.get("name").asText() : email.split("@")[0];

        // Verify the audience matches our client ID
        if (!googleClientId.isEmpty()) {
            String aud = tokenInfo.has("aud") ? tokenInfo.get("aud").asText() : "";
            if (!googleClientId.equals(aud)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google token audience");
            }
        }

        // Find or create user
        Optional<User> existingUser = userRepository.findByEmail(email);
        User user;

        if (existingUser.isPresent()) {
            user = existingUser.get();
        } else {
            // Create new user with a random password hash (Google users don't use password login)
            user = User.builder()
                    .name(name)
                    .email(email)
                    .passwordHash(UUID.randomUUID().toString()) // placeholder, not used for login
                    .build();
            user = userRepository.save(user);
            log.info("Created new user via Google Auth with email: {}", email);
        }

        log.debug("User successfully authenticated via Google: {}", user.getId());
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, new UserResponse(user.getId(), user.getName(), user.getEmail()));
    }

    private JsonNode verifyGoogleToken(String idToken) {
        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken))
                    .GET()
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google token");
            }

            JsonNode body = objectMapper.readTree(response.body());

            // Check email is verified
            if (body.has("email_verified") && !"true".equals(body.get("email_verified").asText())) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google email not verified");
            }

            return body;
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to verify Google token", e);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google token verification failed");
        }
    }
}
