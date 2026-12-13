const assert = require('node:assert');
const path = require('node:path');
const { tests } = require('@iobroker/testing');

const TEMPERATURE_ID = '0_userdata.0.weather.temperature';
const HUMIDITY_ID = '0_userdata.0.weather.humidity';

// Run the integration tests: install js-controller, start the adapter and check that it stays alive.
// See https://github.com/ioBroker/testing for a detailed explanation and further options
tests.integration(path.join(__dirname, '..'), {
    defineAdditionalTests({ suite }) {
        suite('weather-insights: objects and sensors', getHarness => {
            let harness;
            const getState = id =>
                new Promise((resolve, reject) =>
                    harness.states.getState(id, (err, state) => (err ? reject(err) : resolve(state))),
                );
            const setState = (id, state) =>
                new Promise((resolve, reject) =>
                    harness.states.setState(id, state, err => (err ? reject(err) : resolve())),
                );
            /** Polls until the check returns something, the adapter creates its objects in onReady */
            const waitFor = async (check, timeout) => {
                for (const end = Date.now() + timeout; Date.now() < end;) {
                    const result = await check();
                    if (result) {
                        return result;
                    }
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
                return null;
            };
            const sensor = (name, unit) => ({
                type: 'state',
                common: { name, type: 'number', role: 'value', unit, read: true, write: true },
                native: {},
            });

            before(async function () {
                this.timeout(60000);
                harness = getHarness();
                await harness.objects.setObjectAsync(TEMPERATURE_ID, sensor('Temperature', '°C'));
                await harness.objects.setObjectAsync(HUMIDITY_ID, sensor('Humidity', '%'));
                // the temperature is a measurement, the humidity only a command that no adapter confirmed
                await setState(TEMPERATURE_ID, { val: 20, ack: true });
                await setState(HUMIDITY_ID, { val: 50, ack: false });
                await harness.changeAdapterConfig(harness.adapterName, {
                    native: { forecastEnabled: false, temperatureId: TEMPERATURE_ID, humidityId: HUMIDITY_ID },
                });
                await harness.startAdapterAndWait();
            });

            it('creates the buttons write-only and the absolute humidity with its role', async () => {
                for (const id of ['health.migraineToday', 'health.migraineYesterday']) {
                    const obj = await waitFor(() => harness.objects.getObjectAsync(`weather-insights.0.${id}`), 20000);
                    assert.ok(obj, `${id} exists`);
                    assert.strictEqual(obj.common.role, 'button');
                    assert.strictEqual(obj.common.read, false, id);
                    assert.strictEqual(obj.common.write, true, id);
                }
                for (const id of ['humidity.absolute', 'indoor.absolute']) {
                    const obj = await harness.objects.getObjectAsync(`weather-insights.0.${id}`);
                    assert.strictEqual(obj.common.role, 'value.humidity.absolute', id);
                }
            });

            it('ignores a sensor value with ack = false', async () => {
                // compute() runs once at the start, after the inputs were read
                const dewPoint = await waitFor(() => getState('weather-insights.0.humidity.dewPoint'), 20000);
                assert.ok(dewPoint, 'the adapter calculated');
                assert.strictEqual(dewPoint.val, null);
                assert.strictEqual((await getState('weather-insights.0.humidity.absolute'))?.val ?? null, null);
            }).timeout(30000);

            it('takes the value once it is confirmed', async () => {
                await setState(HUMIDITY_ID, { val: 50, ack: true });
                // calculated once a minute
                const absolute = await waitFor(async () => {
                    const val = (await getState('weather-insights.0.humidity.absolute'))?.val;
                    return typeof val === 'number' ? val : null;
                }, 75000);
                // 20 °C and 50 %: 8.6 g/m³
                assert.ok(Math.abs(absolute - 8.6) < 0.2, `absolute humidity ${absolute}`);
            }).timeout(90000);
        });
    },
});
