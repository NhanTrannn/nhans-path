/*
 * Lab: Files with <fstream>: ofstream, ifstream, fstream, open modes, getline vs >>, a file that does not exist
 * Topic: C++ classes / files (W3Schools: C++ Files, <fstream> reference)
 * Predict before running: After writing two lines with ofstream and opening the same file again with ofstream, how many lines are left? And with ios::app? How many words does >> read from "Hello file world"? What does is_open() return for a missing file?
 * Key idea: ofstream opens with ios::out | ios::trunc by default, so the old content is erased; ios::app appends. ifstream is for reading. getline(file, line) reads one whole line (without the '\n'), >> reads one whitespace-separated word. Always check is_open() (or if (!file)); a failed open does not throw. Files close themselves in the destructor (RAII), close() is optional.
 * Try next: Open the file with fstream f(path, ios::in | ios::out) and overwrite the first byte. Replace while (getline(...)) with while (!f.eof()) and see the extra iteration.
 */
#include <cstdio>
#include <fstream>
#include <iostream>
#include <string>
using namespace std;

const char *PATH = "/tmp/bosch_lab_32.txt";

int count_lines()
{
    ifstream in(PATH);
    string line;
    int n = 0;
    while (getline(in, line)) n++;
    return n;
}

int main()
{
    {
        ofstream out(PATH);
        out << "Hello file world\n";
        out << "second line\n";
    }
    cout << "after first write: " << count_lines() << " lines\n";

    {
        ofstream out(PATH);
        out << "only line\n";
    }
    cout << "after second ofstream: " << count_lines() << " lines\n";

    {
        ofstream out(PATH, ios::app);
        out << "Hello file world\n";
    }
    cout << "after ios::app: " << count_lines() << " lines\n";

    ifstream in(PATH);
    string first;
    getline(in, first);
    cout << "getline: [" << first << "]\n";
    string word;
    int words = 0;
    while (in >> word) words++;
    cout << "words with >> on the rest: " << words << '\n';
    in.close();

    fstream f(PATH, ios::in | ios::out);
    f.seekp(0);
    f << 'O';
    f.seekg(0);
    getline(f, first);
    cout << "after overwrite: [" << first << "]\n";
    f.close();

    ifstream missing("/tmp/bosch_lab_no_such_file.txt");
    cout << "missing.is_open() = " << missing.is_open() << ", !missing = " << !missing << '\n';

    remove(PATH);
}
