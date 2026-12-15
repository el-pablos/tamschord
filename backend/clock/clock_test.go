package clock

import (
	"testing"
	"time"
)

func TestNowMsTracksElapsedTime(t *testing.T) {
	start := NowMs()
	if delta := time.Now().UnixMilli() - start; delta < -1000 || delta > 1000 {
		t.Fatalf("clock is %d ms away from Unix time", delta)
	}
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		time.Sleep(2 * time.Millisecond)
		now := NowMs()
		if now < start {
			t.Fatal("server clock went backwards")
		}
		if now > start {
			return
		}
	}
	t.Fatal("server clock did not advance")
}
