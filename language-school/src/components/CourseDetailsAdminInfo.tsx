import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import CourseStudentsList from "./CourseStudentsList";
import { useTranslation } from "react-i18next";
import ApplicationsList from "./ApplicationsList";

const STUDENTS = "students";
const APPLICATIONS = "applications";

interface CourseDetailsAdminInfoProps {
  groupId: number;
  takenPlaces: number;
  setTakenPlaces: Dispatch<SetStateAction<number>>;
}

function CourseDetailsAdminInfo({
  groupId,
  takenPlaces,
  setTakenPlaces,
}: CourseDetailsAdminInfoProps) {
  const [whatIsShown, setWhatIsShown] = useState(STUDENTS);
  const { t } = useTranslation();

  const handleButtonClick = () => {
    setWhatIsShown((prev) => (prev === STUDENTS ? APPLICATIONS : STUDENTS));
  };

  return (
    <div className="course-details-admin-info">
      <button onClick={handleButtonClick} className="small-button">
        {whatIsShown === STUDENTS ? t("showApplications") : t("showStudents")}
      </button>
      {whatIsShown === STUDENTS ? (
        <CourseStudentsList
          groupId={groupId}
          takenPlaces={takenPlaces}
          setTakenPlaces={setTakenPlaces}
        />
      ) : (
        <ApplicationsList
          isUserSpecific={false}
          groupId={groupId}
          applicationsPerPage={2}
        />
      )}
    </div>
  );
}

export default CourseDetailsAdminInfo;
