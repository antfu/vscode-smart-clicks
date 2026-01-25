export class Range {
  constructor(
    public startLine: number,
    public startCharacter: number,
    public endLine: number,
    public endCharacter: number
  ) {}
  
  get start() {
    return { line: this.startLine, character: this.startCharacter }
  }
  
  get end() {
    return { line: this.endLine, character: this.endCharacter }
  }
}

export class Position {
  constructor(public line: number, public character: number) {}
}

export class Selection extends Range {
  constructor(
    anchorLine: number,
    anchorCharacter: number,
    activeLine: number,
    activeCharacter: number
  ) {
    super(anchorLine, anchorCharacter, activeLine, activeCharacter)
  }
}

export const workspace = {}
export const window = {}
export const commands = {}