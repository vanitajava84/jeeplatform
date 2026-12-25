
type SubjectSelectionProps = {
  onSelectSubject: (subject: string) => void;
};
function SubjectSelection({
  onSelectSubject,
}: SubjectSelectionProps) {
  const subjects = [
    {
      name: "Physics",
      icon: "⚛️",
      description: "Mechanics, electricity, optics and modern physics.",
    },
    {
      name: "Chemistry",
      icon: "🧪",
      description: "Physical, organic and inorganic chemistry.",
    },
    {
      name: "Mathematics",
      icon: "📐",
      description: "Algebra, calculus, geometry and more.",
    },
  ];

  return (
    <div className="subject-selection">
      <div className="subject-heading">
        <h2>Choose Your Subject</h2>
        <p>Select a subject to explore its chapters and start practising.</p>
      </div>

      <div className="subject-grid">
        {subjects.map((subject) => (
          <div className="subject-card" key={subject.name}>
            <div className="subject-icon">{subject.icon}</div>

            <h3>{subject.name}</h3>

            <p>{subject.description}</p>

            <button
              type="button"
              className="subject-action-button"
              onClick={() => onSelectSubject(subject.name)}
            >
              Explore Chapters →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
export default SubjectSelection;
