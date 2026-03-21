export class PriorityQueue<T> {
  private heap: { value: T; priority: number }[] = [];

  private swap(i: number, j: number) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  private bubbleUp(index: number) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.heap[parent].priority <= this.heap[index].priority) break;
      this.swap(parent, index);
      index = parent;
    }
  }

  private bubbleDown(index: number) {
    const length = this.heap.length;

    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let smallest = index;

      if (
        left < length &&
        this.heap[left].priority < this.heap[smallest].priority
      )
        smallest = left;

      if (
        right < length &&
        this.heap[right].priority < this.heap[smallest].priority
      )
        smallest = right;

      if (smallest === index) break;

      this.swap(index, smallest);
      index = smallest;
    }
  }

  enqueue(value: T, priority: number) {
    this.heap.push({ value, priority });
    this.bubbleUp(this.heap.length - 1);
  }

  dequeue(): T | undefined {
    if (this.heap.length === 0) return undefined;

    const root = this.heap[0];
    const last = this.heap.pop()!;

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }

    return root.value;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  /** Trả về snapshot heap đã sắp xếp (dùng để debug) */
  toSortedArray(): { value: T; priority: number }[] {
    return [...this.heap].sort((a, b) => a.priority - b.priority);
  }
}
