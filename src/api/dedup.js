// Request deduplication - prevents multiple simultaneous requests for the same endpoint
class RequestDeduplicator {
  constructor() {
    this.pendingRequests = new Map();
  }

  async execute(key, requestFn) {
    // Check if there's already a pending request for this key
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key);
    }

    // Create the request
    const promise = requestFn()
      .finally(() => {
        // Remove from pending when done
        this.pendingRequests.delete(key);
      });

    // Store the promise
    this.pendingRequests.set(key, promise);

    return promise;
  }

  clear() {
    this.pendingRequests.clear();
  }
}

export const requestDeduplicator = new RequestDeduplicator();
