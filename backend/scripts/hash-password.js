// Usage:  npm run hash -- "MyStrongPassword"
//         (or run without an argument and type the password when asked)
// Prints a bcrypt hash to paste into ADMIN_PASSWORD_HASH.
const bcrypt = require('bcryptjs');
const readline = require('readline');

function output(password) {
  if (!password) {
    console.error('Password cannot be empty.');
    process.exit(1);
  }
  console.log('\nADMIN_PASSWORD_HASH=' + bcrypt.hashSync(password, 10) + '\n');
}

const arg = process.argv[2];
if (arg) {
  output(arg);
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Enter the admin password: ', (answer) => {
    rl.close();
    output(answer);
  });
}
