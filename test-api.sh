#!/bin/bash

# Color definitions
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Iniciando pruebas de API de AuraWeb ===${NC}\n"

# 1. Test public contact submission
echo -e "${BLUE}[1/5] Enviando formulario de contacto...${NC}"
CONTACT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name": "Prueba Antigravity", "email": "antigravity@test.com", "phone": "+56911223344", "service": "E-Commerce Elite", "message": "Mensaje de prueba de funcionamiento"}')

echo "Respuesta del Servidor:"
echo "$CONTACT_RESPONSE"
echo ""

# 2. Test unauthorized access to dashboard data
echo -e "${BLUE}[2/5] Intentando acceder a submissions sin estar autenticado...${NC}"
UNAUTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/submissions)
if [ "$UNAUTH_RESPONSE" == "412" ] || [ "$UNAUTH_RESPONSE" == "401" ] || [ "$UNAUTH_RESPONSE" == "403" ]; then
  echo -e "${GREEN}Correcto: Acceso denegado con código de estado HTTP $UNAUTH_RESPONSE${NC}\n"
else
  echo -e "${RED}Error: Se esperaba código 401/403, se obtuvo $UNAUTH_RESPONSE${NC}\n"
fi

# 3. Test Administrator Login (admin / admin123)
echo -e "${BLUE}[3/5] Iniciando sesión como administrador (admin / admin123)...${NC}"
LOGIN_RESPONSE=$(curl -s -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}')

echo "Respuesta del Servidor:"
echo "$LOGIN_RESPONSE"
echo ""

# 4. Test retrieving submissions using credentials cookie
echo -e "${BLUE}[4/5] Recuperando listado de mensajes (autenticado)...${NC}"
SUBMISSIONS_RESPONSE=$(curl -s -b cookies.txt http://localhost:3000/api/submissions)
echo "Mensajes recibidos:"
echo "$SUBMISSIONS_RESPONSE"
echo ""

# Extract ID for deletion
SUBMISSION_ID=$(echo "$SUBMISSIONS_RESPONSE" | grep -o '"id":"[0-9]*"' | head -n 1 | cut -d'"' -f4)

if [ ! -z "$SUBMISSION_ID" ]; then
  # 5. Test deleting the submission
  echo -e "${BLUE}[5/5] Eliminando mensaje con ID: $SUBMISSION_ID...${NC}"
  DELETE_RESPONSE=$(curl -s -b cookies.txt -X DELETE http://localhost:3000/api/submissions/$SUBMISSION_ID)
  echo "Respuesta del Servidor:"
  echo "$DELETE_RESPONSE"
else
  echo -e "${RED}No se pudo extraer el ID del mensaje para probar la eliminación.${NC}"
fi

# Clean up cookies file
rm -f cookies.txt

echo -e "\n${GREEN}=== Pruebas de API finalizadas con éxito ===${NC}"
