import fetch from 'node-fetch';

const API_BASE_URL = 'http://localhost:3000';

type TopWorker = {
    name: string;
    shifts: number;
};

async function getTopWorkers(limit: number = 3): Promise<TopWorker[]> {
    try {
        // Fetch all workers
        const workersRes = await fetch(API_BASE_URL + '/workers');
        if (!workersRes.ok) {
            throw new Error(`Workers API error: ${workersRes.status}`);
        }
        const workersData = await workersRes.json();
        const workers = Array.isArray(workersData) ? workersData : workersData.workers || workersData.data || [];

        // Fetch all shifts
        const shiftsRes = await fetch(API_BASE_URL + '/shifts');
        if (!shiftsRes.ok) {
            throw new Error(`Shifts API error: ${shiftsRes.status}`);
        }
        const shiftsData = await shiftsRes.json();
        const shifts = Array.isArray(shiftsData) ? shiftsData : shiftsData.shifts || shiftsData.data || [];

        if (!Array.isArray(shifts)) {
            throw new Error('Shifts data is not an array');
        }

        // Count shifts per worker
        const shiftCounts: Record<number, number> = {};
        for (const shift of shifts) {
            if (shift.workerId != null) {
                shiftCounts[shift.workerId] = (shiftCounts[shift.workerId] || 0) + 1;
            }
        }

        // Map workers to their shift counts
        const workerStats: TopWorker[] = workers.map((w: any) => ({
            name: w.name,
            shifts: shiftCounts[w.id] || 0,
        }));

        // Sort by shift count descending and take top N
        workerStats.sort((a, b) => b.shifts - a.shifts);
        return workerStats.slice(0, limit);
    } catch (error) {
        throw error;
    }
}

// Main execution
async function main(): Promise<void> {
    try {
        const result = await getTopWorkers();
        console.log(result);
    } catch (error) {
        throw error;
    }
}

// Execute only if this script is run directly (not when imported)
if (require.main === module) {
    main();
}

// Export for potential use in other modules
export { getTopWorkers, type TopWorker };