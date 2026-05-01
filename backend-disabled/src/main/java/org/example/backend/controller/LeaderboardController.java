package org.example.backend.controller;

import org.example.backend.dto.LeaderboardUpsertRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import javax.validation.Valid;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final RestTemplate restTemplate;

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.serviceRoleKey}")
    private String serviceRoleKey;

    public LeaderboardController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @PostMapping("/upsert")
    public ResponseEntity<?> upsertLeaderboard(@Valid @RequestBody LeaderboardUpsertRequest body,
                                               @RequestAttribute(required = false) Jwt jwt,
                                               @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            String email = null;
            if (jwt != null) {
                Object e = jwt.getClaims().get("email");
                if (e != null) email = e.toString();
            }
            // If jwt not available, try to validate incoming token via Supabase auth endpoint
            if (email == null) {
                if (authHeader == null || authHeader.isBlank()) {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Missing Authorization header"));
                }
                // call /auth/v1/user
                String userUrl = supabaseUrl + "/auth/v1/user";
                HttpHeaders hdr = new HttpHeaders();
                hdr.set("Authorization", authHeader);
                hdr.setAccept(java.util.List.of(MediaType.APPLICATION_JSON));
                HttpEntity<Void> req = new HttpEntity<>(hdr);
                ResponseEntity<Map<String, Object>> userResp = restTemplate.exchange(
                        userUrl,
                        HttpMethod.GET,
                        req,
                        new ParameterizedTypeReference<Map<String, Object>>() {}
                );
                if (!userResp.getStatusCode().is2xxSuccessful() || userResp.getBody() == null) {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unable to validate user token"));
                }
                Map<String, Object> user = userResp.getBody();
                email = (String) user.get("email");
            }

            if (email == null) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "email_missing"));

            Map<String, Object> payload = new HashMap<>();
            // Always set the server-authoritative user_email
            payload.put("user_email", email);
            // Only include fields we know exist in the leaderboard table to avoid 400s
            if (body.getFullName() != null) payload.put("full_name", body.getFullName());
            if (body.getTotalStars() != null) payload.put("total_stars", body.getTotalStars());
            if (body.getMasteryPoints() != null) payload.put("mastery_points", body.getMasteryPoints());

            String url = supabaseUrl + "/rest/v1/leaderboard?on_conflict=user_email";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("apikey", serviceRoleKey);
            headers.set("Authorization", "Bearer " + serviceRoleKey);
            headers.set("Prefer", "return=representation");

            HttpEntity<Map<String, Object>> svcReq = new HttpEntity<>(payload, headers);
            ResponseEntity<String> resp = restTemplate.postForEntity(url, svcReq, String.class);

            return ResponseEntity.status(resp.getStatusCode()).body(resp.getBody());
        } catch (RestClientException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", ex.getMessage()));
        }
    }
}

