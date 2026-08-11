interface Account {
    readonly id: number;
    name: string;
    addBalance(amount: number): void;
    withDraw(amount: number): void;
    status(): void;
}

class Account implements Account{
    protected isLimited: boolean = false;
    protected limit: number = 0;
    
    constructor(readonly id: number, public name: string, private balance: number) {}

    addBalance(amount: number): void {
        this.balance += amount;
    }

    withDraw(amount: number): void {
        if(this.isLimited && amount > this.limit) {
            throw new Error(`Withdrawal amount must be at most ${this.limit}`);
        }

        if (amount > this.balance) {
            throw new Error('Insufficient balance');
        }
        this.balance -= amount;
    }

    status() : void {
        console.log(`Account ID: ${this.id}, Name: ${this.name}, Balance: ${this.balance}`);
    }
}

class Student extends Account {
    protected isLimited: boolean = true;
    protected limit: number = 10000;
}

const studentAccount = new Student(1, 'John Doe', 50000);
studentAccount.status(); // Account ID: 1, Name: John Doe, Balance: 50000
studentAccount.withDraw(30000);
studentAccount.status(); // Account ID: 1, Name: John Doe, Balance: 30000
