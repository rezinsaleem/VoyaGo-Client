import PickUpLocation from '../../components/User/PublishRide/RideDetails/PickUpLocation';

const RidePickUpPage = () => (
  <PickUpLocation
    heading="Where do you pick people up?"
    navigateRoute="/ride-dropoff"
    step="pickUp"
  />
);

export default RidePickUpPage;
