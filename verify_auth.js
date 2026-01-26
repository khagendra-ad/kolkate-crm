async function testAuth() {
    const baseUrl = 'http://localhost:4000/auth';
    const protectedUrl = 'http://localhost:4000/protected';

    const email = `test_${Date.now()}@example.com`;
    const password = 'password123';

    console.log(`Testing with email: ${email}`);

    // 1. Register
    console.log('\n--- Registering ---');
    const regRes = await fetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName: 'Test User' }),
    });
    const regData = await regRes.json();
    console.log('Register Status:', regRes.status);
    console.log('Register Body:', JSON.stringify(regData, null, 2));

    if (regRes.status !== 201) {
        console.error('Registration failed');
        return;
    }

    const token = regData.token;

    // 2. Login
    console.log('\n--- Logging In ---');
    const loginRes = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    const loginData = await loginRes.json();
    console.log('Login Status:', loginRes.status);
    console.log('Login Body:', JSON.stringify(loginData, null, 2));

    // 3. Protected Route (No Token)
    console.log('\n--- Testing Protected Route (No Token) ---');
    const protectedNoTokenRes = await fetch(protectedUrl);
    console.log('Status (expect 401):', protectedNoTokenRes.status);

    // 4. Protected Route (With Token)
    console.log('\n--- Testing Protected Route (With Token) ---');
    const protectedTokenRes = await fetch(protectedUrl, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const protectedData = await protectedTokenRes.json();
    console.log('Status (expect 200):', protectedTokenRes.status);
    console.log('Body:', JSON.stringify(protectedData, null, 2));

    // 5. GraphQL Auth Check
    console.log('\n--- Testing GraphQL (Health) ---');
    const gqlRes = await fetch('http://localhost:4000/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: '{ health { ok } }' }),
    });
    console.log('GraphQL Status:', gqlRes.status);
    console.log('GraphQL Body:', await gqlRes.text());
}

testAuth().catch(console.error);
