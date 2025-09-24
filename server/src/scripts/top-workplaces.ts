import fetch from 'node-fetch';

const API_BASE_URL = 'http://localhost:3000';

type TopWorkPlace = {
    name: string;
    shifts: number;
};

async function getTopWorkPlace(limit: number = 3): Promise<TopWorkPlace[]> {
    try {
        // Fetch all workplaces
        const workplacesRes = await fetch(API_BASE_URL + '/workplaces');
        if (!workplacesRes.ok) {
            throw new Error(`Workplaces API error: ${workplacesRes.status}`);
        }
        const workplacesData = await workplacesRes.json();
        const workplaces = Array.isArray(workplacesData) ? workplacesData : workplacesData.workplaces || workplacesData.data || [];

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

        // Count shifts per workplace
        const shiftCounts: Record<number, number> = {};
        for (const shift of shifts) {
            if (shift.workplaceId != null) {
                shiftCounts[shift.workplaceId] = (shiftCounts[shift.workplaceId] || 0) + 1;
            }
        }

        // Map workplaces to their shift counts
        const workplaceStats: TopWorkPlace[] = workplaces.map((w: any) => ({
            name: w.name,
            shifts: shiftCounts[w.id] || 0,
        }));

        // Sort and take top N
        workplaceStats.sort((a, b) => b.shifts - a.shifts);
        return workplaceStats.slice(0, limit);
    } catch (error) {
        throw error;
    }
}

// Main execution
async function main(): Promise<void> {
    try {
        const result = await getTopWorkPlace();
        console.log(result);
    } catch (error) {        
        throw error;
    }
}

// Execute only if this script is run directly (not when imported)
if (require.main === module) {
    main();
}

export { getTopWorkPlace, type TopWorkPlace };