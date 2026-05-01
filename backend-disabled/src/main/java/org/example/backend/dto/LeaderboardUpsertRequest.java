package org.example.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public class LeaderboardUpsertRequest {

    @JsonProperty("full_name")
    @Size(max = 200)
    private String fullName;

    @JsonProperty("total_stars")
    @Min(0)
    private Integer totalStars;

    @JsonProperty("mastery_points")
    @Min(0)
    private Integer masteryPoints;

    @JsonProperty("topics_mastered")
    @Min(0)
    private Integer topicsMastered;

    public LeaderboardUpsertRequest() {}

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Integer getTotalStars() { return totalStars; }
    public void setTotalStars(Integer totalStars) { this.totalStars = totalStars; }

    public Integer getMasteryPoints() { return masteryPoints; }
    public void setMasteryPoints(Integer masteryPoints) { this.masteryPoints = masteryPoints; }

    public Integer getTopicsMastered() { return topicsMastered; }
    public void setTopicsMastered(Integer topicsMastered) { this.topicsMastered = topicsMastered; }
}

