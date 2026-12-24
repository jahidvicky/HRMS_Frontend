import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import DashboardLayout from "../components/layout/DashboardLayout";
import RefreshButton from "../components/common/RefreshButton";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import OfficeScene from "./OfficeScene";
import SeatPanel from "./SeatPanel";
import "./officeMap.css";

// The backend enforces the same list. This one only decides which buttons are shown.
const EDITORS = ["hr", "manager", "superadmin"];

const messageOf = (error) => error.response?.data?.message || "The office map could not be reached. Please try again.";

const OfficeMap = () => {
    const { user } = useContext(AuthContext);
    const canEdit = EDITORS.includes(user?.role);

    const [seats, setSeats] = useState(null);
    const [failure, setFailure] = useState("");
    const [scene, setScene] = useState(null);
    // null, { view: "people" }, { view: "person", desk } or { view: "form", desk, seat }
    const [panel, setPanel] = useState(null);

    const people = useMemo(() => Object.fromEntries((seats || []).map((seat) => [seat.desk, seat])), [seats]);

    const load = useCallback(() => API.get("/office-map")
        .then(({ data }) => { setSeats(data.seats); setFailure(""); })
        .catch((error) => setFailure(messageOf(error))), []);

    useEffect(() => { load(); }, [load]);

    const showPerson = (desk) => {
        setPanel({ view: "person", desk });
        if (scene?.mode === "walk") scene.goToDesk(desk);
        else scene?.select(desk);
    };

    const openForm = (desk = "", seat = null) => {
        setPanel({ view: "form", desk, seat });
        scene?.select(desk || null);
    };

    const closePanel = () => {
        setPanel(null);
        scene?.select(null);
    };

    const chooseDesk = (desk) => {
        if (people[desk]) showPerson(desk);
        else if (canEdit && seats) openForm(desk);
    };

    // Resolves to an error message for the form, or to nothing once the person is saved.
    const saveSeat = async (values, seat) => {
        try {
            const { data } = seat
                ? await API.put(`/office-map/${seat._id}`, values)
                : await API.post("/office-map", values);
            setSeats((list) => [...list.filter((item) => item._id !== data.seat._id), data.seat]);
            toast.success(`${data.seat.name} sits at desk ${data.seat.desk}.`);
            showPerson(data.seat.desk);
            return "";
        } catch (error) {
            // Someone else may have changed the map in the meantime, so show its latest state.
            if ([404, 409].includes(error.response?.status)) load();
            return messageOf(error);
        }
    };

    const removeSeat = async (seat) => {
        const { isConfirmed } = await Swal.fire({
            icon: "warning",
            title: `Remove ${seat.name}?`,
            text: `Desk ${seat.desk} will be free. The employee's HRMS account is not changed.`,
            showCancelButton: true,
            confirmButtonText: "Remove",
            confirmButtonColor: "#DC2626",
        });
        if (!isConfirmed) return;
        try {
            await API.delete(`/office-map/${seat._id}`);
            setSeats((list) => list.filter((item) => item._id !== seat._id));
            closePanel();
            toast.success(`${seat.name} was removed from the office map.`);
        } catch (error) {
            if (error.response?.status === 404) load();
            toast.error(messageOf(error));
        }
    };

    return (
        <DashboardLayout>
            <div className="om-page">
                <div className="page-header-row om-header">
                    <p>Walk through the office and see who sits where.</p>
                    <div className="page-actions">
                        <RefreshButton onRefresh={load} />
                        <button type="button" className="btn btn-ghost" aria-pressed={panel?.view === "people"}
                            onClick={() => (panel?.view === "people" ? closePanel() : setPanel({ view: "people" }))}>
                            People
                        </button>
                        {canEdit && (
                            <button type="button" className="btn btn-primary" disabled={!seats} onClick={() => openForm()}>
                                Add person
                            </button>
                        )}
                    </div>
                </div>

                {failure && <p className="om-failure" role="alert">{failure}</p>}

                <OfficeScene
                    people={people}
                    scene={scene}
                    onReady={setScene}
                    onDesk={chooseDesk}
                    onFloor={() => { if (panel?.view === "person") closePanel(); }}
                    onRoom={closePanel}
                    onFind={showPerson}
                >
                    {panel && (
                        <SeatPanel
                            panel={panel}
                            people={people}
                            loading={!seats && !failure}
                            canEdit={canEdit && !!seats}
                            onClose={closePanel}
                            onChoose={chooseDesk}
                            onWalk={scene ? (desk) => { scene.setMode("walk"); scene.goToDesk(desk); } : null}
                            onEdit={(seat) => openForm(seat.desk, seat)}
                            onRemove={removeSeat}
                            onSave={saveSeat}
                        />
                    )}
                </OfficeScene>
            </div>
        </DashboardLayout>
    );
};

export default OfficeMap;
