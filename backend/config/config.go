package config

import (
	"os"
)

type Config struct {
	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string
	ServerPort string
}

func Load() *Config {
	return &Config{
		DBHost:     getEnv("DB_HOST", "localhost"),
		DBPort:     getEnv("DB_PORT", "5438"),
		DBUser:     getEnv("DB_USER", "otty"),
		DBPassword: getEnv("DB_PASSWORD", "ottypass"),
		DBName:     getEnv("DB_NAME", "otty_db"),
		ServerPort: getEnv("SERVER_PORT", "8100"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
