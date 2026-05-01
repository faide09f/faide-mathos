{
  "name": "Classroom",
  "type": "object",
  "properties": {
    "teacher_email": {
      "type": "string"
    },
    "class_name": {
      "type": "string"
    },
    "class_code": {
      "type": "string",
      "description": "Unique code for students to join"
    },
    "description": {
      "type": "string"
    },
    "student_emails": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "default": []
    }
  },
  "required": [
    "teacher_email",
    "class_name",
    "class_code"
  ]
}