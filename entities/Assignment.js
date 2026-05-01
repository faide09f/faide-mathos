{
  "name": "Assignment",
  "type": "object",
  "properties": {
    "classroom_id": {
      "type": "string"
    },
    "teacher_email": {
      "type": "string"
    },
    "title": {
      "type": "string"
    },
    "topic_id": {
      "type": "string"
    },
    "topic_name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "due_date": {
      "type": "string",
      "format": "date"
    },
    "file_url": {
      "type": "string",
      "description": "Optional uploaded file for the assignment"
    },
    "file_name": {
      "type": "string"
    },
    "questions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "question": {
            "type": "string"
          },
          "options": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "correct_answer": {
            "type": "string"
          }
        }
      }
    }
  },
  "required": [
    "classroom_id",
    "teacher_email",
    "title"
  ]
}