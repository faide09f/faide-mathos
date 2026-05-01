{
  "name": "Lesson",
  "type": "object",
  "properties": {
    "teacher_email": {
      "type": "string"
    },
    "title": {
      "type": "string"
    },
    "content": {
      "type": "string",
      "description": "Written lesson content"
    },
    "topic_id": {
      "type": "string"
    },
    "topic_name": {
      "type": "string"
    },
    "file_url": {
      "type": "string",
      "description": "Uploaded file URL"
    },
    "file_name": {
      "type": "string"
    },
    "lesson_type": {
      "type": "string",
      "enum": [
        "written",
        "file",
        "both"
      ],
      "default": "written"
    }
  },
  "required": [
    "teacher_email",
    "title"
  ]
}