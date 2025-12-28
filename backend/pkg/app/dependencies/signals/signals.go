package signalshandling

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"social/pkg/config"
	errorLogger "social/pkg/utils"
	"syscall"
	"time"
)

func HandleSignals(server *http.Server) {
	signalChannel := make(chan os.Signal, 1)
	signal.Notify(signalChannel, os.Interrupt, syscall.SIGTERM, syscall.SIGINT, syscall.SIGQUIT, syscall.SIGHUP)

	sig := <-signalChannel
	fmt.Printf("Received signal: %s\n", sig)
	fmt.Println("Shutting down gracefully...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Printf("server shutdown error: %v", err)
	}
	// db.CloseDB() // todo:
	config.DB.Close()
	errorLogger.CloseLogger()
	println("shutdowning... ")
	fmt.Println("Exited cleanly.")
}
