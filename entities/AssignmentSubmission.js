{
  "name": "AssignmentSubmission",
  "type": "object",
  "properties": {
    "assignment_id": {
      "type": "string"
    },
    "student_email": {
      "type": "string"
    },
    "answers": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "score": {
      "type": "number"
    },
    "total": {
      "type": "number"
    },
    "teacher_feedback": {
      "type": "string"
    },
    "teacher_stars": {
      "type": "number",
      "default": 0
    },
    "submitted": {
      "type": "boolean",
      "default": false
    }
  },
  "required": [
    "assignment_id",
    "student_email"
  ]
}