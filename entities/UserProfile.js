{
  "name": "UserProfile",
  "type": "object",
  "properties": {
    "user_email": {
      "type": "string",
      "description": "Email of the user"
    },
    "role": {
      "type": "string",
      "enum": [
        "student",
        "teacher"
      ],
      "description": "Student or Teacher"
    },
    "math_level": {
      "type": "string",
      "enum": [
        "beginner",
        "intermediate",
        "advanced"
      ],
      "description": "Math proficiency level"
    },
    "learning_goal": {
      "type": "string",
      "enum": [
        "school",
        "exam_prep",
        "career",
        "fun",
        "teaching"
      ],
      "description": "Why they are learning math"
    },
    "onboarding_complete": {
      "type": "boolean",
      "default": false
    },
    "total_stars": {
      "type": "number",
      "default": 0
    },
    "mastery_points": {
      "type": "number",
      "default": 0
    }
  },
  "required": [
    "user_email"
  ],
  "rls": {}
}