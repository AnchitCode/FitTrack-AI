// Test script to simulate client auth flow
const http = require("http");

const baseURL = "http://localhost:5200/api";

function makeRequest(method, endpoint, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseURL + endpoint);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data, headers: res.headers });
        }
      });
    });

    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function test() {
  console.log("Testing Auth Flow...\n");

  // Test registration
  console.log("1. Testing registration with new user...");
  const signupRes = await makeRequest("POST", "/auth/register", {
    name: "Test User " + Date.now(),
    email: "testuser" + Date.now() + "@example.com",
    password: "password123",
  });
  console.log(`   Status: ${signupRes.status}`);
  console.log(`   Response:`, JSON.stringify(signupRes.data, null, 2));

  if (signupRes.status !== 201) {
    console.log("   ❌ Signup failed!");
    return;
  }

  const token = signupRes.data.token;
  const email = signupRes.data.user.email;
  console.log("   ✓ Signup successful!\n");

  // Test login
  console.log("2. Testing login...");
  const loginRes = await makeRequest("POST", "/auth/login", {
    email,
    password: "password123",
  });
  console.log(`   Status: ${loginRes.status}`);
  console.log(`   Response:`, JSON.stringify(loginRes.data, null, 2));

  if (loginRes.status !== 200) {
    console.log("   ❌ Login failed!");
    return;
  }

  console.log("   ✓ Login successful!\n");

  // Test protected endpoint with token
  console.log("3. Testing protected endpoint with token...");
  const protectedUrl = new URL(baseURL + "/insights/summary");
  const protectedOptions = {
    hostname: protectedUrl.hostname,
    port: protectedUrl.port,
    path: protectedUrl.pathname + protectedUrl.search,
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  };

  const protectedReq = await new Promise((resolve, reject) => {
    const req = http.request(protectedOptions, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on("error", reject);
    req.end();
  });

  console.log(`   Status: ${protectedReq.status}`);
  if (protectedReq.status === 200) {
    console.log("   ✓ Protected endpoint works with token!\n");
  } else {
    console.log(`   ❌ Protected endpoint failed: ${JSON.stringify(protectedReq.data)}\n`);
  }

  console.log("All tests completed!");
}

test().catch(console.error);
