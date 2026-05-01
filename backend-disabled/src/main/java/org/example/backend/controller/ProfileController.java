package org.example.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173") // allow local dev front-end
public class ProfileController {

    private final RestTemplate restTemplate;

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.serviceRoleKey}")
    private String serviceRoleKey;

    public ProfileController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    // Use the Jwt principal provided by Spring Security (resource server)
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                        @RequestAttribute(required = false) Jwt jwt) {
        // If Spring Security is configured, Jwt will be available. Otherwise fall back to verifying via auth endpoint.
        try {
            String email = null;
            if (jwt != null) {
                Object e = jwt.getClaims().get("email");
                if (e != null) email = e.toString();
            }

            if (email == null || email.isBlank()) {
                // As a fallback, try to call Supabase auth endpoint with the provided token
                if (authHeader == null || authHeader.isBlank()) {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Missing Authorization header"));
                }
                String userUrl = supabaseUrl + "/auth/v1/user";
                HttpHeaders headers = new HttpHeaders();
                headers.set("Authorization", authHeader);
                headers.setAccept(List.of(MediaType.APPLICATION_JSON));

                HttpEntity<Void> userReq = new HttpEntity<>(headers);
                ResponseEntity<Map> userResp = restTemplate.exchange(userUrl, HttpMethod.GET, userReq, Map.class);
                if (!userResp.getStatusCode().is2xxSuccessful() || userResp.getBody() == null) {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unable to validate user token"));
                }
                Map user = userResp.getBody();
                email = (String) user.get("email");
            }

            if (email == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "User email missing in auth response"));
            }

            // Query the userprofile table using the service role key (server-side)
            String encoded = URLEncoder.encode(email, StandardCharsets.UTF_8);
            String profileUrl = supabaseUrl + "/rest/v1/userprofile?user_email=eq." + encoded + "&select=*";

            HttpHeaders svcHeaders = new HttpHeaders();
            svcHeaders.set("apikey", serviceRoleKey);
            svcHeaders.set("Authorization", "Bearer " + serviceRoleKey);
            svcHeaders.setAccept(List.of(MediaType.APPLICATION_JSON));

            HttpEntity<Void> svcReq = new HttpEntity<>(svcHeaders);
            ResponseEntity<List> profileResp = restTemplate.exchange(profileUrl, HttpMethod.GET, svcReq, List.class);

            List profiles = profileResp.getBody();
            if (profiles == null || profiles.isEmpty()) {
                return ResponseEntity.ok(Map.of("profile", null));
            }

            return ResponseEntity.ok(Map.of("profile", profiles.get(0)));

        } catch (RestClientException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", ex.getMessage()));
        }
    }
}

