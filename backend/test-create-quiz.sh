#!/bin/bash
# First login to get token
LOGIN_RESPONSE=$(curl -s -X POST http://127.0.0.1:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@quiz.com","password":"admin123"}')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

echo "Token: ${TOKEN:0:50}..."
echo ""
echo "Creating quiz..."
echo ""

# Create quiz
curl -s -X POST http://127.0.0.1:8080/api/quizzes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Test Quiz","description":"Test","category":"Test"}' | jq .
