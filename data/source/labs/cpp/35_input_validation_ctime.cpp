/*
 * Lab: Input validation (fail, clear, ignore), getline after >>, and dates with <ctime>
 * Topic: C++ errors / date (W3Schools: Input Validation, Exceptions, C++ Date, <ctime> reference)
 * Predict before running: The input is "abc 42" — what does the first >> into an int leave in n, and what does fail() return? After clear() but without ignore(), does the next >> succeed? After reading 30 with >>, what does getline read? What date does mktime turn 32 January into? How many days are there between 1 March and 1 February 2026?
 * Key idea: A failed >> sets failbit, writes 0 (C++11) and leaves the bad characters in the stream; every following >> fails until you clear() the flags AND ignore() the bad input. >> leaves the '\n' behind, so a getline right after reads an empty line: use ws or ignore first. time_t counts seconds since 1970; struct tm holds the calendar fields (tm_year = year - 1900, tm_mon = 0..11); mktime normalizes out-of-range fields; strftime formats.
 * Try next: Read from cin instead of the istringstream and type the inputs yourself. Change the date to 29 February 2026 and see what mktime makes of it.
 */
#include <ctime>
#include <iostream>
#include <limits>
#include <sstream>
#include <string>
using namespace std;

int main()
{
    istringstream in("abc 42\n");
    int n = -1;
    in >> n;
    cout << "read 'abc' into int: n = " << n << ", fail() = " << in.fail() << '\n';
    in.clear();
    in >> n;
    cout << "after clear() only: fail() = " << in.fail() << '\n';
    in.clear();
    in.ignore(numeric_limits<streamsize>::max(), ' ');
    in >> n;
    cout << "after clear() + ignore(): n = " << n << ", fail() = " << in.fail() << '\n';

    istringstream in2("30\nJohn Smith\n");
    int age;
    string name;
    in2 >> age;
    getline(in2, name);
    cout << "age = " << age << ", getline right after >> = [" << name << "]\n";
    getline(in2, name);
    cout << "second getline = [" << name << "]\n";

    istringstream in3("-5\n7\n");
    int value;
    while (in3 >> value && (value < 1 || value > 10)) cout << value << " is out of range, ";
    cout << "accepted " << value << '\n';

    try {
        int age2 = 15;
        if (age2 < 18) throw age2;
        cout << "access granted\n";
    } catch (int bad) {
        cout << "access denied, age = " << bad << '\n';
    }

    tm date = {};
    date.tm_year = 2026 - 1900;
    date.tm_mon = 0;
    date.tm_mday = 32;
    date.tm_hour = 12;
    date.tm_isdst = -1;
    mktime(&date);
    char buf[64];
    strftime(buf, sizeof buf, "%Y-%m-%d %A", &date);
    cout << "32 January 2026 -> " << buf << ", tm_mon = " << date.tm_mon << ", tm_wday = " << date.tm_wday << '\n';

    tm march = date;
    march.tm_mon = 2;
    march.tm_mday = 1;
    march.tm_isdst = -1;
    time_t t_feb = mktime(&date), t_mar = mktime(&march);
    double days = difftime(t_mar, t_feb) / 86400;
    cout << "days from 1 Feb to 1 Mar 2026 = " << (long)(days + 0.5) << '\n';

    time_t now = time(nullptr);
    cout << "time(nullptr) > 1.7e9 ? " << (now > 1700000000) << ", sizeof(time_t) = " << sizeof(time_t) << '\n';
}
