
import { useState } from "react";

const API_URL = "http://localhost:8081";

function AddQuestion() {
    const [questionText, setQuestionText] = useState("");
    const [topicId, setTopicId] = useState("");
    const [explanation, setExplanation] = useState("");
    const [options, setOptions] = useState(["", "", "", ""]);
    const [correctOptionIndex, setCorrectOptionIndex] = useState("0");
    const [message, setMessage] = useState("");

    const handleOptionChange = (index: number, value: string) => {
        const updatedOptions = [...options];
        updatedOptions[index] = value;
        setOptions(updatedOptions);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMessage("");

        if (!questionText.trim() || !topicId.trim() ||
            options.some(option => !option.trim())) {
            setMessage("Please fill in the question, topic ID and all four options.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/questions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    questionText,
                    topicId: Number(topicId),
                    explanation,
                    optionTexts: options,
                    correctOptionIndex: Number(correctOptionIndex)
                })
            });

            if (!response.ok) {
                throw new Error(await response.text() || "Failed to save question");
            }

            setMessage("Question saved successfully!");

            setQuestionText("");
            setTopicId("");
            setExplanation("");
            setOptions(["", "", "", ""]);
            setCorrectOptionIndex("0");

        } catch (error) {
            setMessage(
                error instanceof Error ? error.message : "Something went wrong."
            );
        }
    };

    return (
        <div style={{ maxWidth: "750px", margin: "30px auto", padding: "25px" }}>
            <h2>Add New Question</h2>

            <form onSubmit={handleSubmit}>
                <label>Topic ID</label>
                <input
                    type="number"
                    value={topicId}
                    onChange={e => setTopicId(e.target.value)}
                    required
                    style={inputStyle}
                />

                <label>Question</label>
                <textarea
                    value={questionText}
                    onChange={e => setQuestionText(e.target.value)}
                    required
                    style={inputStyle}
                    rows={4}
                />

                <h3>Options</h3>

                {options.map((option, index) => (
                    <div key={index}>
                        <label>Option {String.fromCharCode(65 + index)}</label>
                        <input
                            type="text"
                            value={option}
                            onChange={e => handleOptionChange(index, e.target.value)}
                            required
                            style={inputStyle}
                        />
                    </div>
                ))}

                <label>Correct Answer</label>
                <select
                    value={correctOptionIndex}
                    onChange={e => setCorrectOptionIndex(e.target.value)}
                    style={inputStyle}
                >
                    <option value="0">Option A</option>
                    <option value="1">Option B</option>
                    <option value="2">Option C</option>
                    <option value="3">Option D</option>
                </select>

                <label>Explanation</label>
                <textarea
                    value={explanation}
                    onChange={e => setExplanation(e.target.value)}
                    style={inputStyle}
                    rows={3}
                />

                <button type="submit" style={buttonStyle}>
                    Save Question
                </button>
            </form>

            {message && <p>{message}</p>}
        </div>
    );
}

const inputStyle: React.CSSProperties = {
    display: "block",
    width: "100%",
    padding: "10px",
    marginTop: "8px",
    marginBottom: "18px",
    boxSizing: "border-box"
};

const buttonStyle: React.CSSProperties = {
    padding: "12px 24px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
};

export default AddQuestion;
