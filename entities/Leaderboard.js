{
  "name": "Leaderboard",
  "type": "object",
  "properties": {
    "user_email": {
      "type": "string"
    },
    "full_name": {
      "type": "string"
    },
    "total_stars": {
      "type": "number",
      "default": 0
    },
    "mastery_points": {
      "type": "number",
      "default": 0
    },
    "topics_mastered": {
      "type": "number",
      "default": 0
    }
  },
  "required": [
    "user_email"
  ]
}