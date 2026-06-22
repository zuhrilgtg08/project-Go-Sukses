import { useEffect, useRef } from "react";
import mqtt from "mqtt";

const BROKER_URL = "ws://10.245.136.27:9001";

export function useMQTT() {
  const clientRef = useRef(null);

  useEffect(() => {
    const client = mqtt.connect(BROKER_URL);
    clientRef.current = client;

    client.on("connect", () => {
      console.log("MQTT connected");
    });

    client.on("error", (err) => {
      console.error("MQTT error", err);
    });

    return () => {
      client.end(true);
    };
  }, []);

  const publish = (topic, message) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish(topic, message);
    }
  };

  return { publish };
}
