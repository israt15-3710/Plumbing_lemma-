# Pumping Lemma Lab

## About the Project

Pumping Lemma Lab is a web application developed using **HTML, CSS, and JavaScript**. It lets users enter a regular expression and explore the pumping lemma for regular languages.

Users can test strings, list short strings in the language, find the minimum pumping length, and pump a string interactively. The application converts the regular expression into a finite automaton and uses it for these tasks. For a selected string, it splits the string into three parts, `x`, `y`, and `z`, repeats `y` as many times as selected, and checks whether the new string is still in the language.

This project is designed to help students understand the pumping lemma and practise JavaScript functions, recursion, loops, arrays, string manipulation, and DOM (Document Object Model) operations.

The project idea follows the MIPU tool by Rivera and Xu ([arXiv:2302.12941](https://arxiv.org/abs/2302.12941)).

## Features

- Simple and user-friendly interface.
- Enter a regular expression or choose an example.
- Test whether a string belongs to the language.
- List short strings of the language, from shortest to longest.
- Calculate the exact minimum pumping length `p`.
- Show a string that cannot be pumped for `p − 1`, explaining why a smaller length fails.
- List valid splits `x`, `y`, and `z` of a string.
- Repeat `y` with a slider (`i = 0` to `6`).
- Display the `x`, `y`, and `z` parts in different colours.
- Show an error message for an invalid regular expression.
- Support light mode and dark mode.
- Work directly in a web browser.
- Require no additional installation.

## Technologies Used

- **HTML:** Creates the structure of the webpage.
- **CSS:** Provides styling, colours, layout, and dark mode.
- **JavaScript:** Builds the automaton, runs the pumping lemma algorithms, and displays the results.

## How to Run

1. Put `index.html`, `style.css`, and `script.js` in the same folder.
2. Open the folder in Visual Studio Code.
3. Right-click `index.html` and choose **Open with Live Server**. Alternatively, double-click `index.html` to open it in a browser.

The page loads two Google Fonts from the internet. If the computer is offline, the page still works with default fonts.

## Regular Expression Symbols

| Symbol | Meaning |
|---|---|
| `U`, `|`, or `∪` | Union |
| `*` | Star (repeat zero or more times) |
| `e` | Empty string (`ε`) |
| `\` | Empty set |
| `()` | Grouping |

Any other character is treated as a symbol of the alphabet. The letters `U` and `e` are reserved, so they cannot be used as alphabet symbols.

## How It Works

1. The user enters a regular expression.
2. `buildNFA()` reads the expression with a small recursive parser. Star is applied first, then concatenation, then union.
3. `buildDFA()` converts the NFA into a DFA using subset construction and marks which states can still reach an accepting state.
4. The user chooses one of the three sections:
   - **Test a string:** `accepts()` reads the string through the DFA and checks whether it ends in an accepting state.
   - **Short strings:** `generate()` uses breadth-first search to list accepted strings, from shortest to longest.
   - **Minimum pumping length:** `minPumping()` tries `p = 1, 2, 3, ...` and uses `findBad()` to look for a string that cannot be pumped. The first `p` with no such string is the answer.
5. After `p` is found, the page suggests a string and `validSplits()` lists all valid splits of it.
6. The user moves the slider to choose `i`. The page displays `x`, `y^i`, and `z`, then shows whether the new string is in the language.

## Example Outputs

### Example 1: Membership Test

- Expression: `10*1`
- Input: `1001`
- Result: **Accepted** — the string is in the language.

Input: `10`

Result: **Rejected** — the string is not in the language.

### Example 2: Short Strings

- Expression: `10*1`
- Result: `11, 101, 1001, 10001, 100001, ...`

### Example 3: Minimum Pumping Length

- Expression: `10*1`
- Minimum pumping length: `p = 3`
- `p = 2` fails because `11` cannot be pumped.

### Example 4: Pumping a String

- String: `101`
- Split: `x = 1`, `y = 0`, `z = 1`
- `i = 2`
- New string: `1001` — in the language.

### Example 5: Union of a Finite and an Infinite Part

- Expression: `aabUa*b*`
- Minimum pumping length: `p = 1`

### Example 6: Invalid Expression

- Input: `(01`
- Error: Add the missing `)`.

## JavaScript Concepts Used

- **Functions:** `buildNFA()`, `buildDFA()`, `generate()`, `findBad()`, and `minPumping()` each perform a specific task.
- **Recursion:** The parser functions `union()`, `concat()`, `star()`, and `atom()` call each other to read nested expressions.
- **Arrays, Sets, and Maps:** Store states, transitions, and visited configurations.
- **Array methods:** `map()`, `filter()`, `flatMap()`, `every()`, and `reduce()` process states and strings.
- **Loops:** `for` and `while` loops build the automaton and run searches.
- **Queues:** Breadth-first search finds the shortest strings and shortest counterexample.
- **if-else:** Handles valid, invalid, and empty cases.
- **try / catch and throw:** Show readable error messages.
- **String methods:** `slice()`, `repeat()`, and `replace()` split, repeat, and clean strings.
- **DOM operations:** `getElementById()`, `createElement()`, `textContent`, and event handlers (`onclick`, `oninput`) connect the logic to the page.

## Limitations

- The search grows quickly with `p`, so very large expressions show a message instead of a result.
- The DFA is limited to 200 states and is not minimised, so its state count can be larger than the smallest possible DFA.
- The page does not draw the automaton.
- Character classes and the operators `+` and `?` are not supported.

## Conclusion

Pumping Lemma Lab is a learning project that connects automata theory with practical JavaScript. It shows how a regular expression becomes an NFA and a DFA, how the minimum pumping length can be calculated, and how pumping a string keeps it inside a regular language.

It also gives students a hands-on way to experiment with the pumping lemma instead of only reading its proof.

## Academic Context

B.Sc. in Software Engineering

## License

This project is created for educational purposes.


