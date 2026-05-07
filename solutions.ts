// Problem 1

function filterEvenNumbers(array: number[]): number[] {
    return array.filter(num => num % 2 === 0);
}


// Problem 2

function reverseString(str: string): string {
    return str.split('').reverse().join('');
}

// Problem 3

type StringOrNumber = string | number;

function checkType(value: StringOrNumber): string {
    if (typeof value === 'string') {
        return 'string';
    } return 'number';

}


// Problem 4

function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
    return obj[key];
}

const user = { id: 7, name: "Kuddus Vai", age: 27 };

getProperty(user, "name");


// Problem 5

interface Book {
    title: string;
    author: string;
    publishedYear: number;
}

function toggleReadStatus(book: Book): Book & { isRead: boolean } {
    return { ...book, isRead: true };
}


// Problem 6

class Person {
    name: string;
    age: number;

    constructor(name: string, age: number) {
        this.name = name;
        this.age = age;
    }
}
class Student extends Person {
    grade: string;

    constructor(name: string, age: number, grade: string) {
        super(name, age);
        this.grade = grade;
    }

    getDetails(): string {
        return `Name: ${this.name}, Age: ${this.age}, Grade: ${this.grade}`;
    }
}


// Problem 7

function getIntersection<T>(array1: T[], array2: T[]): T[] {
    return array1.filter(value => array2.includes(value));
}



console.log(getIntersection([1, 2, 3, 4, 5], [3, 4, 5, 6, 7]));
