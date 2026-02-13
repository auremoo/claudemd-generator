---
id: testing
name: Testing Strategy
category: quality
order: 20
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: framework
    type: enum
    enumValues: ["vitest", "jest", "pytest", "xunit", "junit", "go-test", "cargo-test"]
    default: "vitest"
    description: "Primary test framework"
  - name: coverageThreshold
    type: number
    default: 80
    description: "Minimum code coverage percentage"
  - name: e2eFramework
    type: enum
    enumValues: ["playwright", "cypress", "selenium", "none"]
    default: "none"
    description: "End-to-end testing framework"
  - name: strategy
    type: enum
    enumValues: ["unit-first", "integration-first", "tdd", "bdd"]
    default: "unit-first"
    description: "Primary testing strategy"
---

## Testing Strategy

{{#if testing}}
### Testing Philosophy

{{#if (eq testing.strategy "unit-first")}}
**Strategy: Unit-First Testing**

- Write unit tests for every public function, method, and module
- Unit tests are the foundation — they run fast, catch regressions early, and document behavior
- Integration tests cover the seams between modules (database queries, API calls, message passing)
- Test pyramid: many unit tests, fewer integration tests, minimal E2E tests
- Write tests alongside the implementation, not as an afterthought
- Every bug fix must include a regression test before the fix is applied
{{/if}}

{{#if (eq testing.strategy "integration-first")}}
**Strategy: Integration-First Testing**

- Prioritize integration tests that verify real component interactions
- Test through public APIs and module boundaries rather than internal implementation details
- Unit tests are reserved for complex algorithms, pure business logic, and edge cases
- Test trophy: mostly integration tests, supported by unit tests for complexity and E2E for critical paths
- Use real databases (via test containers) and real HTTP calls (via test servers) where practical
- Mock only external third-party services that you do not control
{{/if}}

{{#if (eq testing.strategy "tdd")}}
**Strategy: Test-Driven Development (TDD)**

- Follow the Red-Green-Refactor cycle strictly:
  1. **Red**: Write a failing test that defines the desired behavior
  2. **Green**: Write the minimum code to make the test pass
  3. **Refactor**: Improve the code while keeping all tests green
- Write one test at a time — do not batch test creation
- Tests should be specific and express intent: test one behavior per test case
- Let the tests drive the design — if something is hard to test, redesign it
- Commit after each Green and after each Refactor step
- Every public function must be written test-first
{{/if}}

{{#if (eq testing.strategy "bdd")}}
**Strategy: Behavior-Driven Development (BDD)**

- Write tests as specifications using Given/When/Then format:
  - **Given**: The initial context or preconditions
  - **When**: The action or event that occurs
  - **Then**: The expected outcome or assertion
- Test names should read as natural language: `should return user profile when valid token is provided`
- Organize tests by feature/behavior, not by implementation class
- Collaborate with stakeholders to define acceptance criteria as executable specifications
- Use a BDD framework or naming convention consistently across all test files
- Each user story must have corresponding BDD tests before it is considered done
{{/if}}

### Test Framework

{{#if (eq testing.framework "vitest")}}
**Framework: Vitest**

- Configure via `vitest.config.ts` (or within `vite.config.ts` under `test`)
- Use `describe` blocks to group related tests; `it` or `test` for individual cases
- Use `vi.mock()` for module mocking and `vi.fn()` for function spies
- Prefer `vi.spyOn()` over manual mocks when you only need to observe calls
- Use `beforeEach` / `afterEach` for setup/teardown; avoid shared mutable state between tests
- Run tests in watch mode during development: `vitest --watch`
- Use `vitest --coverage` for coverage reports

```
npm run test           # Run all tests
npm run test:watch     # Watch mode
npm run test:coverage  # With coverage report
```
{{/if}}

{{#if (eq testing.framework "jest")}}
**Framework: Jest**

- Configure via `jest.config.ts` or the `jest` key in `package.json`
- Use `describe` blocks to group related tests; `it` or `test` for individual cases
- Use `jest.mock()` for module mocking and `jest.fn()` for function spies
- Use `jest.spyOn()` when you need to observe calls without replacing implementation
- Prefer `toEqual` over `toBe` for object comparisons; use `toStrictEqual` when you care about types
- Use `beforeEach` / `afterEach` for setup/teardown; avoid shared mutable state
- Run tests with `--runInBand` in CI for deterministic results if needed

```
npm run test           # Run all tests
npm run test:watch     # Watch mode
npm run test:coverage  # With coverage report
```
{{/if}}

{{#if (eq testing.framework "pytest")}}
**Framework: pytest**

- Configure via `pyproject.toml` under `[tool.pytest.ini_options]`
- Use plain functions prefixed with `test_` — avoid class-based tests unless grouping is needed
- Use `@pytest.fixture` for setup/teardown and shared test data
- Prefer fixture injection over manual setup in test functions
- Use `@pytest.mark.parametrize` for data-driven tests with multiple inputs
- Use `pytest-mock` (`mocker` fixture) for mocking; avoid `unittest.mock` directly
- Tag slow tests with `@pytest.mark.slow` and exclude them from fast feedback loops

```
pytest                          # Run all tests
pytest -x                       # Stop on first failure
pytest --cov=src --cov-report=term-missing  # With coverage
pytest -k "test_user"           # Run tests matching pattern
```
{{/if}}

{{#if (eq testing.framework "xunit")}}
**Framework: xUnit**

- Organize tests in a separate `*.Tests` project mirroring the source project structure
- Use `[Fact]` for single-case tests and `[Theory]` with `[InlineData]` for parameterized tests
- Follow the Arrange-Act-Assert pattern explicitly in every test method
- Use constructor injection for test setup; implement `IDisposable` for teardown
- Use `IClassFixture<T>` for expensive shared state (database, service containers)
- Use FluentAssertions or Shouldly for readable assertion syntax
- Mock dependencies with Moq or NSubstitute

```
dotnet test                          # Run all tests
dotnet test --filter "Category=Unit" # Run unit tests only
dotnet test --collect:"XPlat Code Coverage"  # With coverage
```
{{/if}}

{{#if (eq testing.framework "junit")}}
**Framework: JUnit 5**

- Use `@Test` for test methods, `@DisplayName` for readable test descriptions
- Use `@Nested` classes to group related test cases within a test class
- Use `@ParameterizedTest` with `@ValueSource`, `@CsvSource`, or `@MethodSource` for data-driven tests
- Use `@BeforeEach` / `@AfterEach` for setup/teardown
- Use `@ExtendWith(MockitoExtension.class)` for mock injection with `@Mock` and `@InjectMocks`
- Follow the Arrange-Act-Assert pattern; each test method tests one behavior
- Use AssertJ for fluent, readable assertions

```
mvn test                       # Run all tests
mvn test -Dtest=UserServiceTest  # Run specific test class
mvn verify                     # Run integration tests (failsafe)
```
{{/if}}

{{#if (eq testing.framework "go-test")}}
**Framework: Go Testing**

- Test files live alongside source files with the `_test.go` suffix
- Use `testing.T` for unit tests and `testing.B` for benchmarks
- Use table-driven tests as the standard pattern for multiple input/output cases
- Use `t.Run()` for subtests to provide clear names and parallel execution
- Use `t.Helper()` in shared test utility functions for proper error reporting
- Use `t.Parallel()` for tests that can run concurrently
- Mock interfaces using handwritten fakes or `gomock` / `testify/mock`

```go
// Table-driven test pattern
func TestCalculateTotal(t *testing.T) {
    tests := []struct {
        name     string
        input    []Item
        expected float64
    }{
        {"empty cart", nil, 0},
        {"single item", []Item{{Price: 10}}, 10},
    }
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got := CalculateTotal(tt.input)
            if got != tt.expected {
                t.Errorf("got %f, want %f", got, tt.expected)
            }
        })
    }
}
```

```
go test ./...                  # Run all tests
go test -race ./...            # With race detector
go test -coverprofile=coverage.out ./...  # With coverage
```
{{/if}}

{{#if (eq testing.framework "cargo-test")}}
**Framework: Cargo Test**

- Unit tests live in the same file as the source code inside a `#[cfg(test)] mod tests` block
- Integration tests live in the `tests/` directory at the crate root
- Use `#[test]` for test functions; use `#[should_panic(expected = "...")]` for expected panics
- Use `assert_eq!`, `assert_ne!`, and `assert!` macros for assertions
- Prefer returning `Result<(), Error>` from tests over `unwrap()` when testing error paths
- Use `#[ignore]` for slow tests; run them explicitly with `cargo test -- --ignored`
- Use `proptest` or `quickcheck` for property-based testing of pure functions

```
cargo test                     # Run all tests
cargo test -- --test-threads=1 # Serial execution
cargo test --lib               # Unit tests only
cargo test --test integration  # Integration tests only
```
{{/if}}

### Code Coverage

- **Minimum coverage threshold: {{#if testing.coverageThreshold}}{{testing.coverageThreshold}}%{{else}}80%{{/if}}**
- Coverage is enforced in CI — builds fail if coverage drops below the threshold
- Coverage measures confidence, not correctness — do not write trivial tests just to hit the number
- Focus coverage on business logic, edge cases, and error paths
- Exclude from coverage metrics:
  - Generated code and type definitions
  - Configuration and bootstrap files
  - Third-party adapters and thin wrappers
  - Main entry points / composition roots
{{#if (gt testing.coverageThreshold 90)}}
- With a {{testing.coverageThreshold}}% threshold, ensure you are testing meaningful behavior, not just chasing lines
- Consider mutation testing (Stryker, mutmut, cargo-mutants) to validate test quality over quantity
{{/if}}

### End-to-End Testing

{{#if (eq testing.e2eFramework "playwright")}}
**E2E Framework: Playwright**

- Configure via `playwright.config.ts`
- Use Page Object Model (POM) pattern to abstract page interactions from test logic
- Test across multiple browsers: Chromium, Firefox, WebKit
- Use `test.describe` for grouping and `test.beforeEach` for navigation/setup
- Prefer user-visible locators: `getByRole`, `getByLabel`, `getByText` over CSS selectors
- Use `expect(locator).toBeVisible()` and similar auto-waiting assertions
- Run E2E tests against a deployed preview or local server — never against mocked HTML
- Tag smoke tests separately and run them on every PR; full E2E suite on merge to main

```
npx playwright test                    # Run all E2E tests
npx playwright test --project=chromium # Single browser
npx playwright test --ui               # Interactive UI mode
npx playwright codegen                 # Generate tests by recording
```
{{/if}}

{{#if (eq testing.e2eFramework "cypress")}}
**E2E Framework: Cypress**

- Configure via `cypress.config.ts`
- Use custom commands (`cy.login()`, `cy.seedDatabase()`) for common operations
- Prefer `cy.findByRole`, `cy.findByLabelText` (via `@testing-library/cypress`) over `cy.get`
- Never use `cy.wait(ms)` — use assertions and intercepts to wait for conditions
- Use `cy.intercept()` to stub or spy on network requests
- Isolate test data — each test should set up its own state
- Run E2E tests headlessly in CI; use the interactive runner during development

```
npx cypress run                # Run headlessly
npx cypress open               # Interactive runner
npx cypress run --spec "cypress/e2e/auth/**"  # Run specific specs
```
{{/if}}

{{#if (eq testing.e2eFramework "selenium")}}
**E2E Framework: Selenium**

- Use the Page Object Model (POM) to encapsulate page structure and interactions
- Prefer explicit waits (`WebDriverWait`) over implicit waits or sleep
- Use stable locator strategies: `By.id`, `By.name`, `By.cssSelector` — avoid XPath when simpler options exist
- Keep tests independent — each test should log in, perform its action, and clean up
- Run tests in a containerized browser (Selenium Grid or Docker) for consistency
- Set a reasonable global timeout and fail fast on stale elements
- Generate screenshots on failure for debugging
{{/if}}

{{#if (eq testing.e2eFramework "none")}}
No E2E framework is configured. For critical user flows, consider adding E2E tests as the project matures. Focus on comprehensive unit and integration tests in the meantime.
{{/if}}

### Test Organization & Naming

- Test file location:
{{#if (oneOf testing.framework "vitest" "jest")}}
  - Place test files adjacent to source: `UserService.ts` / `UserService.test.ts`
  - Or use a `__tests__` directory within each module
{{/if}}
{{#if (eq testing.framework "pytest")}}
  - Place tests in a `tests/` directory mirroring the source structure
  - Test files: `test_<module_name>.py`; test functions: `test_<behavior>()`
{{/if}}
{{#if (eq testing.framework "go-test")}}
  - Place tests alongside source: `user_service.go` / `user_service_test.go`
  - Use the `_test` package suffix for black-box testing when appropriate
{{/if}}
{{#if (eq testing.framework "cargo-test")}}
  - Unit tests: inline `#[cfg(test)] mod tests` in each source file
  - Integration tests: `tests/` directory at the crate root
{{/if}}
{{#if (eq testing.framework "xunit")}}
  - Separate test project: `MyProject.Tests` alongside `MyProject`
  - Mirror the source project folder structure in the test project
{{/if}}
{{#if (eq testing.framework "junit")}}
  - Mirror the source package structure in `src/test/java/`
  - Test class: `<ClassName>Test.java`
{{/if}}

- Name tests descriptively — a failing test name should explain what broke:
  - Good: `should return 404 when user does not exist`
  - Bad: `test user endpoint`
- Each test verifies one behavior — avoid multi-assertion tests that check unrelated things
- Use the Arrange-Act-Assert (AAA) pattern consistently
- No test should depend on another test's execution or state

{{else}}
### Testing Defaults

- Write tests alongside implementation — every public function should have tests
- Maintain a minimum of 80% code coverage, enforced in CI
- Follow the test pyramid: many unit tests, fewer integration tests, minimal E2E tests
- Name tests descriptively: a failing test should explain what broke
- Use the Arrange-Act-Assert pattern
- Each test verifies one behavior
- Tests must be independent — no shared mutable state, no ordering dependencies
- Every bug fix must include a regression test
{{/if}}
