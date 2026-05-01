{
  "name": "TopicProgress",
  "type": "object",
  "properties": {
    "user_email": {
      "type": "string"
    },
    "topic_id": {
      "type": "string",
      "description": "Identifier for the topic"
    },
    "topic_name": {
      "type": "string"
    },
    "category": {
      "type": "string"
    },
    "video_watched": {
      "type": "boolean",
      "default": false
    },
    "quiz_score": {
      "type": "number",
      "default": 0
    },
    "quiz_total": {
      "type": "number",
      "default": 0
    },
    "tasks_completed": {
      "type": "number",
      "default": 0
    },
    "tasks_total": {
      "type": "number",
      "default": 0
    },
    "mastery_percent": {
      "type": "number",
      "default": 0
    },
    "stars_earned": {
      "type": "number",
      "default": 0
    },
    "quiz_advice": {
      "type": "string"
    }
  },
  "required": [
    "user_email",
    "topic_id"
  ]
}