import { render, screen } from "@testing-library/react";
import FocusBlur from "../components/FocusBlur/FocusBlur";

test("blurs and dims the page behind the active element", () => {
  render(
    <FocusBlur active>
      <p>Editor</p>
    </FocusBlur>,
  );

  expect(screen.getByTestId("focus-blur")).toBeInTheDocument();
  expect(screen.getByText("Editor")).toBeInTheDocument();
});

test("removes the blur when it is closed", () => {
  const { rerender } = render(
    <FocusBlur active>
      <p>Editor</p>
    </FocusBlur>,
  );

  rerender(
    <FocusBlur active={false}>
      <p>Editor</p>
    </FocusBlur>,
  );

  expect(screen.queryByTestId("focus-blur")).not.toBeInTheDocument();
  expect(screen.getByText("Editor")).toBeInTheDocument();
});
