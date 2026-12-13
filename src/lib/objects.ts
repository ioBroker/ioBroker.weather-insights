/**
 * Definitions of the states the adapter writes. Created on start, so there is one place to look them up.
 */

export interface StateDef {
    id: string;
    name: string;
    type: ioBroker.CommonType;
    role: string;
    unit?: string;
    /** false for a button: it is only written */
    read?: boolean;
    write?: boolean;
    states?: Record<string, string>;
    min?: number;
    max?: number;
    def?: ioBroker.StateValue;
}

export const CHANNELS: Record<string, string> = {
    pressure: 'Air pressure',
    storm: 'Storm risk',
    humidity: 'Humidity',
    indoor: 'Indoor climate and ventilation',
    wind: 'Wind',
    temperature: 'Temperature',
    frost: 'Frost',
    fog: 'Fog',
    thunderstorm: 'Thunderstorms',
    front: 'Fronts',
    health: 'Weather sensitivity (migraine)',
    'health.today': 'Today',
    'health.tomorrow': 'Tomorrow',
    'health.dayAfter': 'Day after tomorrow',
    forecast: 'Forecast comparison',
    summary: 'Summary',
};

const LEVEL_0_3 = { 0: 'none', 1: 'low', 2: 'medium', 3: 'high' };
const LEVEL_0_4 = { 0: 'low', 1: 'moderate', 2: 'elevated', 3: 'strong', 4: 'very strong' };

function healthDay(prefix: string): StateDef[] {
    return [
        { id: `${prefix}.level`, name: 'Level', type: 'number', role: 'value', states: LEVEL_0_4, min: 0, max: 4 },
        { id: `${prefix}.text`, name: 'Text', type: 'string', role: 'text' },
        { id: `${prefix}.change3h`, name: 'Largest 3 h change', type: 'number', role: 'value', unit: 'hPa' },
        { id: `${prefix}.change6h`, name: 'Largest 6 h change', type: 'number', role: 'value', unit: 'hPa' },
        { id: `${prefix}.change12h`, name: 'Largest 12 h change', type: 'number', role: 'value', unit: 'hPa' },
        { id: `${prefix}.change24h`, name: 'Largest 24 h change', type: 'number', role: 'value', unit: 'hPa' },
        { id: `${prefix}.peakFrom`, name: 'Strongest 6 h change from', type: 'number', role: 'date' },
        { id: `${prefix}.peakTo`, name: 'Strongest 6 h change until', type: 'number', role: 'date' },
    ];
}

export const STATES: StateDef[] = [
    { id: 'info.lastUpdate', name: 'Last calculation', type: 'number', role: 'date' },
    { id: 'info.sources', name: 'Source of each input', type: 'string', role: 'json' },
    { id: 'info.forecastTime', name: 'Time of the last forecast', type: 'number', role: 'date' },

    { id: 'pressure.seaLevel', name: 'Sea-level pressure', type: 'number', role: 'value.pressure', unit: 'hPa' },
    { id: 'pressure.change1h', name: 'Change in 1 h', type: 'number', role: 'value', unit: 'hPa' },
    { id: 'pressure.change3h', name: 'Change in 3 h', type: 'number', role: 'value', unit: 'hPa' },
    { id: 'pressure.change6h', name: 'Change in 6 h', type: 'number', role: 'value', unit: 'hPa' },
    { id: 'pressure.change12h', name: 'Change in 12 h', type: 'number', role: 'value', unit: 'hPa' },
    { id: 'pressure.change24h', name: 'Change in 24 h', type: 'number', role: 'value', unit: 'hPa' },
    {
        id: 'pressure.tendency',
        name: 'Tendency over 3 h (-4 falling very rapidly .. 4 rising very rapidly)',
        type: 'number',
        role: 'value',
        min: -4,
        max: 4,
    },
    { id: 'pressure.tendencyText', name: 'Tendency', type: 'string', role: 'text' },
    {
        id: 'pressure.wmoCode',
        name: 'WMO characteristic of the tendency (0..8)',
        type: 'number',
        role: 'value',
        min: 0,
        max: 8,
    },
    { id: 'pressure.wmoText', name: 'WMO characteristic', type: 'string', role: 'text' },
    {
        id: 'pressure.zambrettiCode',
        name: 'Zambretti letter (A settled fine .. Z stormy)',
        type: 'string',
        role: 'text',
    },
    {
        id: 'pressure.zambrettiText',
        name: 'Zambretti forecast for the next 6-12 h',
        type: 'string',
        role: 'weather.title.forecast.0',
    },
    {
        id: 'pressure.course',
        name: 'Hourly sea-level pressure from 24 h ago to 48 h ahead (JSON: [[ts, hPa, 0 measured | 1 forecast]])',
        type: 'string',
        role: 'json',
    },

    { id: 'storm.level', name: 'Storm risk', type: 'number', role: 'value.warning', states: LEVEL_0_3, min: 0, max: 3 },
    { id: 'storm.text', name: 'Storm risk', type: 'string', role: 'text' },
    {
        id: 'storm.today',
        name: 'Storm risk today from forecast gusts',
        type: 'number',
        role: 'value.warning',
        states: LEVEL_0_3,
    },
    {
        id: 'storm.tomorrow',
        name: 'Storm risk tomorrow from forecast gusts',
        type: 'number',
        role: 'value.warning',
        states: LEVEL_0_3,
    },

    { id: 'humidity.dewPoint', name: 'Dew point', type: 'number', role: 'value.temperature.dewpoint', unit: '°C' },
    { id: 'humidity.frostPoint', name: 'Frost point', type: 'number', role: 'value.temperature', unit: '°C' },
    {
        id: 'humidity.absolute',
        name: 'Absolute humidity',
        type: 'number',
        role: 'value.humidity.absolute',
        unit: 'g/m³',
    },
    { id: 'humidity.spread', name: 'Spread temperature - dew point', type: 'number', role: 'value', unit: 'K' },
    { id: 'humidity.cloudBase', name: 'Cloud base above ground', type: 'number', role: 'value.distance', unit: 'm' },
    {
        id: 'humidity.muggy',
        name: 'Mugginess',
        type: 'number',
        role: 'value',
        states: { 0: 'comfortable', 1: 'muggy', 2: 'oppressive', 3: 'very oppressive' },
    },
    { id: 'humidity.muggyText', name: 'Mugginess', type: 'string', role: 'text' },

    { id: 'indoor.dewPoint', name: 'Indoor dew point', type: 'number', role: 'value.temperature.dewpoint', unit: '°C' },
    {
        id: 'indoor.absolute',
        name: 'Indoor absolute humidity',
        type: 'number',
        role: 'value.humidity.absolute',
        unit: 'g/m³',
    },
    { id: 'indoor.moldRisk', name: 'Mould risk', type: 'number', role: 'value.warning', states: LEVEL_0_3 },
    { id: 'indoor.moldText', name: 'Mould risk', type: 'string', role: 'text' },
    {
        id: 'indoor.ventilation',
        name: 'Ventilation advice',
        type: 'string',
        role: 'text',
        states: { ventilate: 'ventilate', neutral: 'neutral', 'keep-closed': 'keep closed' },
    },
    { id: 'indoor.ventilate', name: 'Ventilating dries the room', type: 'boolean', role: 'indicator' },
    { id: 'indoor.ventilationText', name: 'Ventilation advice', type: 'string', role: 'text' },
    {
        id: 'indoor.humidityDifference',
        name: 'Absolute humidity indoor minus outdoor',
        type: 'number',
        role: 'value',
        unit: 'g/m³',
    },

    { id: 'wind.speed', name: 'Wind speed', type: 'number', role: 'value.speed.wind', unit: 'm/s' },
    { id: 'wind.beaufort', name: 'Wind force', type: 'number', role: 'value', unit: 'Bft', min: 0, max: 12 },
    { id: 'wind.gustBeaufort', name: 'Gust force', type: 'number', role: 'value', unit: 'Bft', min: 0, max: 12 },
    { id: 'wind.gustFactor', name: 'Gust factor (gust / mean wind)', type: 'number', role: 'value' },
    {
        id: 'wind.shift3h',
        name: 'Change of the direction in 3 h (+ veering, - backing)',
        type: 'number',
        role: 'value',
        unit: '°',
    },

    {
        id: 'temperature.feelsLike',
        name: 'Felt temperature',
        type: 'number',
        role: 'value.temperature.feelslike',
        unit: '°C',
    },
    {
        id: 'temperature.windChill',
        name: 'Wind chill',
        type: 'number',
        role: 'value.temperature.windchill',
        unit: '°C',
    },
    { id: 'temperature.heatIndex', name: 'Heat index', type: 'number', role: 'value.temperature', unit: '°C' },
    { id: 'temperature.humidex', name: 'Humidex', type: 'number', role: 'value.temperature', unit: '°C' },
    { id: 'temperature.change3h', name: 'Change in 3 h', type: 'number', role: 'value', unit: 'K' },

    {
        id: 'frost.level',
        name: 'Frost risk',
        type: 'number',
        role: 'value.warning',
        states: { 0: 'none', 1: 'ground frost possible', 2: 'frost expected', 3: 'frost' },
    },
    { id: 'frost.text', name: 'Frost risk', type: 'string', role: 'text' },
    { id: 'frost.iceRisk', name: 'Hoar frost or black ice possible', type: 'boolean', role: 'indicator.alarm' },
    {
        id: 'frost.nextMin',
        name: 'Lowest forecast temperature in the next 18 h',
        type: 'number',
        role: 'value.temperature.min',
        unit: '°C',
    },

    { id: 'fog.level', name: 'Fog risk', type: 'number', role: 'value.warning', states: LEVEL_0_3 },
    { id: 'fog.text', name: 'Fog risk', type: 'string', role: 'text' },

    {
        id: 'thunderstorm.level',
        name: 'Thunderstorm risk now and in the next 12 h',
        type: 'number',
        role: 'value.warning',
        states: LEVEL_0_3,
    },
    { id: 'thunderstorm.text', name: 'Thunderstorm risk', type: 'string', role: 'text' },
    {
        id: 'thunderstorm.today',
        name: 'Thunderstorm risk today (CAPE)',
        type: 'number',
        role: 'value.warning',
        states: LEVEL_0_3,
    },
    {
        id: 'thunderstorm.tomorrow',
        name: 'Thunderstorm risk tomorrow (CAPE)',
        type: 'number',
        role: 'value.warning',
        states: LEVEL_0_3,
    },
    {
        id: 'thunderstorm.capeMax12h',
        name: 'Highest CAPE in the next 12 h',
        type: 'number',
        role: 'value',
        unit: 'J/kg',
    },

    {
        id: 'front.type',
        name: 'Front',
        type: 'string',
        role: 'text',
        states: { none: 'none', warm: 'warm front approaching', cold: 'cold front passed' },
    },
    { id: 'front.text', name: 'Front', type: 'string', role: 'text' },
    { id: 'front.lastColdFront', name: 'Last detected cold front', type: 'number', role: 'date' },

    ...healthDay('health.today'),
    ...healthDay('health.tomorrow'),
    ...healthDay('health.dayAfter'),
    {
        id: 'health.migraineToday',
        name: 'Record a migraine today',
        type: 'boolean',
        role: 'button',
        read: false,
        write: true,
    },
    {
        id: 'health.migraineYesterday',
        name: 'Record a migraine yesterday',
        type: 'boolean',
        role: 'button',
        read: false,
        write: true,
    },
    {
        id: 'health.diary',
        name: 'Diary of pressure changes and migraine days',
        type: 'string',
        role: 'json',
        write: true,
        def: '[]',
    },
    { id: 'health.analysis', name: 'Analysis of the diary', type: 'string', role: 'text' },
    { id: 'health.suggestedSensitivity', name: 'Sensitivity matching the diary', type: 'string', role: 'text' },

    {
        id: 'forecast.pressureBias',
        name: 'Measured minus forecast sea-level pressure',
        type: 'number',
        role: 'value',
        unit: 'hPa',
    },
    {
        id: 'forecast.temperatureBias',
        name: 'Measured minus forecast temperature',
        type: 'number',
        role: 'value',
        unit: 'K',
    },

    {
        id: 'summary.level',
        name: 'Highest weather warning (storm, thunderstorm, frost, fog)',
        type: 'number',
        role: 'value.warning',
        states: LEVEL_0_3,
    },
    { id: 'summary.text', name: 'Active weather warnings', type: 'string', role: 'text' },
];
