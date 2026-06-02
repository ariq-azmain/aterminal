export class JobControl {
    constructor() {
        this.jobs = new Map();
        this.nextJobId = 1;
    }
    
    addJob(process, background = true) {
        const id = this.nextJobId++;
        this.jobs.set(id, { id, process, background, status: 'running' });
        return id;
    }
    
    getJob(id) {
        return this.jobs.get(id);
    }
    
    listJobs() {
        return Array.from(this.jobs.values()).map(j => ({
            id: j.id,
            command: j.process.command,
            status: j.status
        }));
    }
    
    killJob(id) {
        const job = this.jobs.get(id);
        if (job) {
            job.status = 'terminated';
            this.jobs.delete(id);
        }
    }
}