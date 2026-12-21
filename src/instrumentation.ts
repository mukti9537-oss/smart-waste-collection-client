import dns from "dns";

export function register() {
  const dnsServers = ["8.8.4.4", "8.8.8.8"];
  dns.setServers(dnsServers);
  dns.promises.setServers(dnsServers);
}
