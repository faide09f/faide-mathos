package org.example.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class AiController {

    private final RestTemplate restTemplate;

    @Value("${supabase.url}")
    private String supabaseUrl;

    public AiController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @PostMapping("/ai-generate")
    public ResponseEntity<?> proxyAiGenerate(@RequestBody Map<String, Object> body,
                                             @RequestHeader(value = "Authorization", required = false) String authHeader,
                                             @RequestAttribute(required = false) Jwt jwt) {
        try {
            // Forward the request server-side to Supabase Edge Function to avoid browser CORS issues
            String fnUrl = supabaseUrl + "/functions/v1/ai-generate";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            // Forward the user's Authorization header if present (function may use it)
            if (authHeader != null && !authHeader.isBlank()) {
                headers.set("Authorization", authHeader);
            }

            HttpEntity<Map<String, Object>> req = new HttpEntity<>(body, headers);
            ResponseEntity<String> resp = restTemplate.postForEntity(fnUrl, req, String.class);

            HttpHeaders respHeaders = new HttpHeaders();
            respHeaders.setContentType(MediaType.APPLICATION_JSON);
            return new ResponseEntity<>(resp.getBody(), respHeaders, resp.getStatusCode());
        } catch (RestClientException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", ex.getMessage()));
        }
    }
}

