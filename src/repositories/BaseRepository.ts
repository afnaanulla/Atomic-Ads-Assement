export abstract class BaseRepository<T> {
  protected items: Map<string, T> = new Map();

  public async findById(id: string): Promise<T | null> {
    return this.items.get(id) || null;
  }

  public async findAll(): Promise<T[]> {
    return Array.from(this.items.values());
  }

  public async save(item: T & { id: string }): Promise<T> {
    this.items.set(item.id, item);
    return item;
  }

  public async delete(id: string): Promise<boolean> {
    return this.items.delete(id);
  }

  public async exists(id: string): Promise<boolean> {
    return this.items.has(id);
  }

  public async count(): Promise<number> {
    return this.items.size;
  }

  public async clear(): Promise<void> {
    this.items.clear();
  }

  protected filterItems(predicate: (item: T) => boolean): T[] {
    return Array.from(this.items.values()).filter(predicate);
  }
}