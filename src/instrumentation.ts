export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const dns = await import("dns");
    const dnsServers = ["8.8.4.4", "8.8.8.8"];
    dns.setServers(dnsServers);
    dns.promises.setServers(dnsServers);
  }
}