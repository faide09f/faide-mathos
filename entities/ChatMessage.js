{
  "name": "ChatMessage",
  "type": "object",
  "properties": {
    "classroom_id": {
      "type": "string",
      "description": "The classroom/group this message belongs to. Use 'global' for all users."
    },
    "sender_email": {
      "type": "string"
    },
    "sender_name": {
      "type": "string"
    },
    "message": {
      "type": "string"
    }
  },
  "required": [
    "sender_email",
    "message",
    "classroom_id"
  ]
}