// Video interview page. It asks the API for the interview (only the candidate and the
// recruiter concerned get it) and embeds the Jitsi Meet room in an iframe.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchInterview } from "../api/interviews";
import Alert from "../components/Alert";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { getDashboardPath, useAuth } from "../context/AuthContext";
import { formatTimeSlot } from "../utils/format";

const JITSI_URL = "https://meet.jit.si/";

export default function InterviewRoom() {
  const { id } = useParams();
  const { user } = useAuth();
  const [reloadCount, setReloadCount] = useState(0);

  // The answer of the API, with the key of the request it belongs to (see Home.jsx)
  const requestKey = id + "#" + reloadCount;
  const [response, setResponse] = useState({ key: null, interview: null, error: null });
  const isLoading = response.key !== requestKey;

  useEffect(() => {
    let ignore = false;
    const interviewId = requestKey.split("#")[0];

    fetchInterview(interviewId)
      .then((interview) => {
        if (!ignore) setResponse({ key: requestKey, interview, error: null });
      })
      .catch((error) => {
        if (!ignore) setResponse({ key: requestKey, interview: null, error });
      });

    return () => {
      ignore = true;
    };
  }, [requestKey]);

  const dashboardPath = getDashboardPath(user.role);

  if (isLoading) {
    return <Loader message="Opening the interview room…" />;
  }

  if (response.error) {
    // 403: business rule 5, only the two people concerned can enter. 404: unknown interview.
    const isForbidden = response.error.status === 403 || response.error.status === 404;

    return (
      <div className="container page">
        <div className="state-box">
          {isForbidden ? (
            <>
              <h1 className="state-box__title">You cannot join this interview</h1>
              <p className="state-box__text">
                Only the candidate and the recruiter of this interview can enter the room. Check the link in your
                dashboard.
              </p>
            </>
          ) : (
            <Alert type="error" title="We could not open the interview room">
              {response.error.message}
            </Alert>
          )}
          <div className="form-actions state-box__actions">
            {!isForbidden && (
              <button type="button" className="btn btn--secondary" onClick={() => setReloadCount(reloadCount + 1)}>
                Try again
              </button>
            )}
            <Link to={dashboardPath} className="btn btn--primary">
              Back to my dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const interview = response.interview;
  const offer = interview.application.offer;
  const candidateName = interview.application.candidate.user.name;
  const recruiterName = interview.recruiter.user.name;
  // encodeURIComponent keeps the URL valid whatever the room name contains
  const roomUrl = JITSI_URL + encodeURIComponent(interview.room_name);

  return (
    <div className="container page">
      <Link to={dashboardPath} className="back-link">
        ← Back to my dashboard
      </Link>

      <header className="interview-room__header">
        <div>
          <p className="page-header__eyebrow">Video interview</p>
          <h1 className="page-header__title">{offer.title}</h1>
          <p className="page-header__text">
            {offer.company.company_name} · {formatTimeSlot(interview.time_slot)}
          </p>
          <p className="page-header__text">
            Candidate: <strong>{candidateName}</strong> · Recruiter: <strong>{recruiterName}</strong>
          </p>
        </div>
        <div className="table-actions">
          <StatusBadge status={interview.status} />
          <a href={roomUrl} target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--small">
            Open in a new tab
          </a>
        </div>
      </header>

      <div className="interview-room__frame">
        <iframe
          className="interview-room__iframe"
          src={roomUrl}
          title={`Video interview for ${offer.title}`}
          allow="camera; microphone; fullscreen; display-capture"
          allowFullScreen
        />
      </div>

      <p className="interview-room__tip">
        Allow your browser to use your camera and microphone. If the video does not start or asks you to sign in, use
        “Open in a new tab”: the room is the same.
      </p>
    </div>
  );
}
