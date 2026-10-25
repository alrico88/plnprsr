/** A departure (SID) or arrival (STAR) procedure. */
export default class Procedure {
  /** The procedure's name */
  public name: string;

  /** The runway the procedure belongs to */
  public runway: string;

  /**
   * @param name - The procedure's name
   * @param runway - The runway the procedure belongs to, such as `36R`
   */
  constructor(name: string, runway: string) {
    this.name = name;
    this.runway = runway;
  }
}
