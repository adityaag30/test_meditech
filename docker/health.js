const SURFACES = [];

async function health(r) {
    const enabled = SURFACES.filter(function (s) { return process.env[s.flag] === '1'; });
    const probes = [r.subrequest('/_health/backend'), r.subrequest('/_health/frontend', { method: 'HEAD' })]
        .concat(enabled.map(function (s) { return r.subrequest(s.uri); }));
    const replies = await Promise.all(probes);
    const mcpUp = enabled.every(function (s, i) { return replies[2 + i].status === 200; });

    const services = {
        backend: replies[0].status === 200 ? 'running' : 'unavailable',
        frontend: replies[1].status < 400 ? 'running' : 'unavailable',
        mcp: enabled.length === 0 ? 'disabled' : mcpUp ? 'running' : 'unavailable',
    };
    const healthy = services.backend === 'running' && services.frontend === 'running' &&
        services.mcp !== 'unavailable';

    r.headersOut['Content-Type'] = 'application/json';
    r.headersOut['Cache-Control'] = 'no-store';
    r.return(healthy ? 200 : 503, JSON.stringify(
        Object.assign({ status: healthy ? 'healthy' : 'degraded' }, services)));
}

export default { health };
