FROM golang:1.23.0 AS builder

WORKDIR /app/backend

COPY . .

RUN go build -o social ./cmd/main.go

FROM debian:stable-slim

RUN apt-get update && apt-get upgrade -y

WORKDIR /app/backend

# Create logs directory with proper permissions
RUN mkdir -p /app/logs && chmod -R 777 /app/logs

COPY --from=builder /app/backend/social     .

EXPOSE 8080

# CMD ["./social"]
