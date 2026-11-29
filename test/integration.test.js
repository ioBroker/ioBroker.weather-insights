const path = require('node:path');
const { tests } = require('@iobroker/testing');

// Run the integration tests: install js-controller, start the adapter and check that it stays alive.
// See https://github.com/ioBroker/testing for a detailed explanation and further options
tests.integration(path.join(__dirname, '..'));
